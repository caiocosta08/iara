import { asNumber, safeLower } from "./text";
import { corpusFromRows, buildVocab, idfVector, tfidfVector, cosine, makeBlob, tokenizeStr } from "./tfidf";
import { openai } from "./openai";

export function normalizeMapping(columns: string[]) {
    const has = (c: string) => columns.includes(c);
    const m: Record<string, string> = {};
    m["nome"] = has("NO_ENTIDADE") ? "NO_ENTIDADE" : (columns.find(c => /nome|escola/i.test(c)) ?? "NO_ENTIDADE");
    m["estado"] = has("SG_UF") ? "SG_UF" : (has("NO_UF") ? "NO_UF" : "estado");
    m["municipio"] = has("NO_MUNICIPIO") ? "NO_MUNICIPIO" : "municipio";
    m["bairro"] = has("NO_BAIRRO") ? "NO_BAIRRO" : "bairro";
    m["etapa"] = has("TP_AEE") ? "TP_AEE" : "etapa";
    m["rede"] = has("TP_DEPENDENCIA") ? "TP_DEPENDENCIA" : "rede";
    m["ideb"] = "ideb"; m["aprovacao"] = "aprovacao"; m["abandono"] = "abandono"; m["reprovacao"] = "reprovacao"; m["distorcao"] = "distorcao_idade_serie";
    m["salas"] = has("QT_SALAS_UTILIZADAS") ? "QT_SALAS_UTILIZADAS" : (has("SALAS_TOTAL") ? "SALAS_TOTAL" : "salas");
    m["alunos"] = columns.some(c => /^QT_MAT_/i.test(c)) ? "MATRICULAS_TOTAL" : "alunos";
    return m;
}

export function enrichIntrinsics(rows: Record<string, any>[], mapping: Record<string, string>) {
    const out = rows.map(r => ({ ...r }));
    // MATRICULAS_TOTAL
    const matCols = Object.keys(out[0] ?? {}).filter(c => /^QT_MAT_/i.test(c));
    if (matCols.length > 0) {
        out.forEach(r => {
            r["MATRICULAS_TOTAL"] = matCols.reduce((acc, c) => {
                const v = asNumber(r[c]); return acc + (v ?? 0);
            }, 0);
        });
    }
    // SALAS_TOTAL (se partes)
    const hasDentro = out.some(r => r["QT_SALAS_UTILIZADAS_DENTRO"] != null);
    const hasFora = out.some(r => r["QT_SALAS_UTILIZADAS_FORA"] != null);
    if (hasDentro || hasFora) {
        out.forEach(r => {
            const d = asNumber(r["QT_SALAS_UTILIZADAS_DENTRO"]) ?? 0;
            const f = asNumber(r["QT_SALAS_UTILIZADAS_FORA"]) ?? 0;
            r["SALAS_TOTAL"] = d + f;
        });
    }
    // garante colunas referenciadas
    for (const [k, col] of Object.entries(mapping)) {
        out.forEach(r => { if (!(col in r)) r[col] = null; });
    }
    return out;
}

function numericBoost(a: any, b: any, m: Record<string, string>) {
    let boost = 0;
    if (safeLower(a[m["estado"]]) && safeLower(a[m["estado"]]) === safeLower(b[m["estado"]])) boost += 0.05;
    if (safeLower(a[m["municipio"]]) && safeLower(a[m["municipio"]]) === safeLower(b[m["municipio"]])) boost += 0.05;
    if (safeLower(a[m["etapa"]]) && safeLower(a[m["etapa"]]) === safeLower(b[m["etapa"]])) boost += 0.04;
    for (const [k, w] of [["ideb", 0.04], ["alunos", 0.03], ["salas", 0.02]] as [string, number][]) {
        const col = m[k]; const va = asNumber(a[col]); const vb = asNumber(b[col]);
        if (va != null && vb != null) {
            const denom = Math.max(1, Math.abs(va) + Math.abs(vb));
            boost += w * (1 - Math.min(1, Math.abs(va - vb) / denom));
        }
    }
    return boost;
}

export function shortlistAndRank(successRows: any[], inputRow: any, m: Record<string, string>) {
    const corpus = successRows.map(r => makeBlob(r, m));
    const docs = corpusFromRows(successRows, (_) => ""); // dummy
    const vocab = buildVocab(corpus.map(tokenizeStr));
    const idf = idfVector(corpus.map(tokenizeStr), vocab);

    const targetVec = tfidfVector(tokenizeStr(makeBlob(inputRow, m)), vocab, idf);
    const docVecs = corpus.map(s => tfidfVector(tokenizeStr(s), vocab, idf));

    const base = docVecs.map(v => cosine(targetVec, v));
    const boosts = successRows.map(r => numericBoost(inputRow, r, m));
    const scores = base.map((b, i) => 0.9 * b + 0.1 * boosts[i]);

    const idx = scores.map((s, i) => [i, s] as const).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    return { idxSorted: idx, scores };
}

export async function llmJson(prompt: string) {
    const rsp = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
            { role: "system", content: "Você é um analista educacional. Retorne SOMENTE JSON válido." },
            { role: "user", content: prompt },
        ],
    });
    return JSON.parse(rsp.choices[0].message.content ?? "{}");
}
