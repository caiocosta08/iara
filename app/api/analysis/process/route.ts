import { NextResponse } from "next/server";
import { readCsvAsObjects } from "@/lib/csv";
import { normalizeMapping, enrichIntrinsics, shortlistAndRank, llmJson } from "@/lib/analysis";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
    const { id } = await req.json() as { id: string };
    if (!id) return NextResponse.json({ error: "missing id" }, { status: 400 });

    // marca como processing (caso não esteja)
    await prisma.analysis.update({
        where: { id },
        data: { status: "processing", errorMessage: null }
    });

    const t0 = Date.now();
    try {
        // carrega registro (para saber qual escola foi escolhida)
        const current = await prisma.analysis.findUnique({ where: { id } });
        if (!current) return NextResponse.json({ error: "not found" }, { status: 404 });

        // 1) Carrega CSVs
        const all = readCsvAsObjects("teste_pb.csv");
        const success = readCsvAsObjects("escolas_de_sucesso.csv");
        const mAll = normalizeMapping(Object.keys(all[0] ?? {}));
        const mSuc = normalizeMapping(Object.keys(success[0] ?? {}));
        const allE = enrichIntrinsics(all, mAll);
        const sucE = enrichIntrinsics(success, mSuc);

        // inputRow vem do snapshot salvo (garante consistência)
        const inputRow = current.targetRow as any;

        // 2) Shortlist + rank
        const { idxSorted } = shortlistAndRank(sucE, inputRow, mSuc);
        const shortIdx = idxSorted.slice(0, Math.min(30, idxSorted.length));
        const candidates = shortIdx.map(i => sucE[i]);

        // 3) Top-5 (LLM)
        const criteria = [
            "localização (UF, município)",
            "etapa/modalidade",
            "porte (alunos/salas se houver)",
            "indicadores de desempenho (IDEB, aprovação, abandono, distorção)",
            "perfil socioeconômico (quando presente)",
            "características operacionais/pedagógicas"
        ];
        const promptTop5 = `
Classifique as escolas MODELO por similaridade em relação à ESCOLA ALVO.
Use critérios: ${criteria.join(", ")}.
Retorne SOMENTE JSON: {"top5":[{"nome":"...","indice_no_shortlist":<int>,"score_similaridade":<0..1>,"criterios_mais_relevantes":["..."],"resumo_justificativa":"..."}]}

ESCOLA_ALVO:
${JSON.stringify(inputRow)}

ESCOLAS_MODELO_SHORTLIST (ordem como lista):
${JSON.stringify(candidates)}
`;
        const rankJson = await llmJson(promptTop5);
        const top5 = (rankJson?.top5 ?? []).slice(0, 5).map((it: any) => {
            const iShort = Math.max(0, Math.min(shortIdx.length - 1, Number(it.indice_no_shortlist) || 0));
            const iGlobal = shortIdx[iShort];
            const row = { ...sucE[iGlobal] };
            return {
                ...row,
                _llm_sim_score: it.score_similaridade ?? 0,
                _llm_just: it.resumo_justificativa ?? "",
                _llm_criterios: it.criterios_mais_relevantes ?? []
            };
        });

        // 4) Blocos LLM
        const promptPlan = `
Gere um PLANO DE AÇÃO detalhado para a ESCOLA ALVO, aprendendo com as 5 ESCOLAS MODELO.
Retorne SOMENTE JSON: {"plano":[{"acao":"...","passo_a_passo":["..."],"responsaveis":["..."],"kpis":["..."],"riscos_mitigacoes":["..."]}],
"causas_de_sucesso_nos_modelos":["..."],"por_que_funciona_no_alvo":"..."}
ALVO: ${JSON.stringify(inputRow)}
MODELOS: ${JSON.stringify(top5)}
`;
        const plan = await llmJson(promptPlan);

        const promptDiag = `
Liste AO MENOS 5 problemas prováveis para a ESCOLA ALVO.
Retorne SOMENTE JSON: {"problemas":[{"titulo":"...","descricao":"..."}]}
ALVO: ${JSON.stringify(inputRow)}
`;
        const diagnose = await llmJson(promptDiag);

        const promptImpact = `
Estime impactos prováveis em quatro eixos: "aprendizado","frequencia","clima","comunidade".
Retorne SOMENTE JSON: {"aprendizado":"...","frequencia":"...","clima":"...","comunidade":"..."}
ALVO: ${JSON.stringify(inputRow)}
MODELOS: ${JSON.stringify(top5)}
`;
        const impact = await llmJson(promptImpact);

        const promptFin = `
Analista federal: traga (1) Prioridades de investimento, (2) Custos médios estimados (1º ano),
(3) Retorno financeiro esperado (economias por redução de evasão/repetência).
Retorne SOMENTE JSON:
{"itens":[
  {"nome":"Prioridades de investimento (visão federal)","itens_prioritarios":["..."]},
  {"nome":"Custos médios estimados (1º ano)","formacao_docente":"R$ ...","tutoria_reforco":"R$ ...","transporte":"R$ ...","monitoramento":"R$ ...","custo_total":"R$ ..."},
  {"nome":"Retorno financeiro esperado (economias anuais)","economia_por_reducao_abandono":"R$ ...","economia_por_reducao_repetencia":"R$ ...","economia_total":"R$ ...","saldo_estimado":"R$ ...","hipoteses":{"alunos":0,"abandono_atual_pp":0,"abandono_meta_pp":0,"reprovacao_atual_pp":0,"reprovacao_meta_pp":0}}
], "observacoes":"..."}
ALVO: ${JSON.stringify(inputRow)}
MODELOS: ${JSON.stringify(top5)}
`;
        const finance = await llmJson(promptFin);

        // 5) Atualiza como completed
        await prisma.analysis.update({
            where: { id },
            data: {
                top5: top5 as any,
                plan: plan as any,
                diagnose: diagnose as any,
                impact: impact as any,
                finance: finance as any,
                status: "completed",
                finishedAt: new Date(),
                errorMessage: null,
            }
        });

        return NextResponse.json({ ok: true, tookMs: Date.now() - t0 });
    } catch (e: any) {
        await prisma.analysis.update({
            where: { id },
            data: { status: "failed", finishedAt: new Date(), errorMessage: e?.message ?? String(e) }
        });
        return NextResponse.json({ error: e?.message ?? "fail" }, { status: 500 });
    }
}
