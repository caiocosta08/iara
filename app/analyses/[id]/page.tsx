import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnalysisWatcher } from "@/components/analysis-watcher";

async function fetchAnalysis(id: string) {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/analysis/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params; // ✅
    const a = await fetchAnalysis(id);
    if (!a) notFound();

    const top5 = (a.top5 || []) as any[];
    return (
        <main className="p-6 space-y-6">
            <AnalysisWatcher id={id} initial={a} />

            <h1 className="text-3xl font-bold">{a.schoolName}</h1>
            <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md"><CardHeader><CardTitle>Top-5 modelos</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                    {top5?.length > 0 && top5.map((r, i) => (
                        <div key={i} className="p-3 rounded-lg border">
                            <div className="font-semibold">{r.NO_ENTIDADE ?? r["nome_da_escola"] ?? "—"}</div>
                            <div className="text-sm">Similaridade: {Number(r._llm_sim_score ?? 0).toFixed(2)}</div>
                            {r._llm_just && <div className="text-sm opacity-80">{r._llm_just}</div>}
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md"><CardHeader><CardTitle>Plano de ação (LLM)</CardTitle></CardHeader>
                <CardContent>
                    {(a.plan?.plano ?? []).map((p: any, i: number) => (
                        <div key={i} className="mb-3 p-3 border rounded">
                            <div className="font-semibold">{p.acao}</div>
                            {Array.isArray(p.passo_a_passo) && <ul className="list-disc ml-5 text-sm">
                                {p.passo_a_passo.map((s: string, k: number) => <li key={k}>{s}</li>)}
                            </ul>}
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md"><CardHeader><CardTitle>Diagnóstico</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                    {(a.diagnose?.problemas ?? []).map((p: any, i: number) => (
                        <div key={i} className="text-sm">• <b>{p.titulo}</b> — {p.descricao}</div>
                    ))}
                </CardContent>
            </Card>

            <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md"><CardHeader><CardTitle>Impacto possível</CardTitle></CardHeader>
                <CardContent className="grid gap-3 md:grid-cols-2">
                    {["aprendizado", "frequencia", "clima", "comunidade"].map(k => (
                        <div key={k} className="p-3 border rounded">
                            <div className="font-semibold capitalize">{k}</div>
                            <div className="text-sm opacity-80">{a.impact?.[k] ?? "—"}</div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md"><CardHeader><CardTitle>Financeiro (visão federal)</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                    {(a.finance?.itens ?? []).map((bl: any, i: number) => (
                        <div key={i} className="p-3 border rounded">
                            <div className="font-semibold">{bl.nome}</div>
                            <div className="text-sm opacity-80">
                                {Array.isArray(bl.itens_prioritarios) && bl.itens_prioritarios.map((x: string, k: number) => <div key={k}>• {x}</div>)}
                                {!Array.isArray(bl.itens_prioritarios) && Object.entries(bl).filter(([k]) => k !== "nome").map(([k, v]) => (
                                    <div key={k}>• <b>{k}</b>: {String(v)}</div>
                                ))}
                            </div>
                        </div>
                    ))}
                    {a.finance?.observacoes && <div className="text-xs opacity-70">{a.finance.observacoes}</div>}
                </CardContent>
            </Card>
        </main>
    );
}
