// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// async function getMetrics() {
//     const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/metrics`, { cache: "no-store" });
//     console.log({ res })
//     return res.json();
// }

// export default async function Page() {
//     const m = await getMetrics();
//     console.log({ m })
//     return (
//         <main className="p-6 space-y-6">
//             <h1 className="text-3xl font-bold">🧠 IARA — Dashboard</h1>
//             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//                 <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md"><CardHeader><CardTitle>Analises realizadas</CardTitle></CardHeader>
//                     <CardContent><p className="text-3xl font-semibold">{m.totalAnalyses ?? 0}</p></CardContent></Card>
//                 <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md"><CardHeader><CardTitle>Similaridade média</CardTitle></CardHeader>
//                     <CardContent><p className="text-3xl font-semibold">{m.avgSimilarity ?? 0}</p></CardContent></Card>
//             </div>
//         </main>
//     );
// }


// app/(dashboard)/page.tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart3, Gauge, History, Rocket, School, Sparkles, ArrowRight } from "lucide-react";

async function getMetrics() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/metrics`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

function StatCard({
  title,
  value,
  icon: Icon,
  hint,
  accent = "from-indigo-500 to-violet-500",
}: {
  title: string;
  value: string | number;
  icon: any;
  hint?: string;
  accent?: string;
}) {
  return (
    <Card className="relative overflow-hidden border-0 shadow-sm ring-1 ring-black/5 hover:shadow-lg transition-all hover:-translate-y-0.5">
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
        <span className={`rounded-full p-2 bg-gradient-to-br ${accent} text-white shadow-sm`}>
          <Icon className="h-4 w-4" />
        </span>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-semibold tracking-tight">{value}</div>
        {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}

function Hero() {
  const hasKey = Boolean(process.env.OPENAI_API_KEY);
  return (
    <div className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white p-8 shadow-xl">
      {/* Glow + shapes */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5" />
            <span className="text-sm opacity-90">IA para impacto educacional</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold leading-tight">
            IARA — Inteligência para Análise de Resultados Acadêmicos
          </h1>
          <p className="mt-2 text-white/80">
            Gere análises de similaridade entre escolas, descubra “modelos de sucesso” e receba planos de ação,
            diagnósticos e estimativas de impacto a partir dos seus próprios CSVs.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="bg-white text-indigo-700 hover:bg-indigo-50 shadow-lg">
              <Link href="/new" className="inline-flex items-center gap-2">
                <Rocket className="h-5 w-5" />
                Criar nova análise
                <Arrow RightIcon />
              </Link>
            </Button>
            <Badge variant="secondary" className="bg-white/15 text-white border-white/30 backdrop-blur">
              {hasKey ? "OpenAI conectado" : "OPENAI_API_KEY ausente"}
            </Badge>
          </div>
        </div>

        {/* Visual da direita: “orbita de dados” */}
        <div className="relative h-48 w-48 lg:h-56 lg:w-56 mx-auto">
          {/* Globo */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 35% 35%, rgba(255,255,255,0.28), rgba(255,255,255,0.08) 50%, rgba(0,0,0,0.12) 90%)",
              boxShadow: "inset -25px -15px 40px rgba(0,0,0,.15), 0 10px 30px rgba(0,0,0,.25)",
            }}
          />
          {/* anel */}
          <div className="absolute inset-0 rounded-full ring-2 ring-white/20" />
          <div className="absolute inset-6 rounded-full ring ring-white/10" />
          <div className="absolute inset-12 rounded-full ring ring-white/10" />

            {/* órbita + lua */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative h-64 w-64 -m-8">
                <div className="absolute inset-0 rounded-full border border-white/20" />
                <div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-[spin_10s_linear_infinite]"
                  style={{ transformOrigin: "0 0" }}
                >
                  <div className="translate-x-32">
                    <div className="h-5 w-5 rounded-full bg-white shadow-lg ring-2 ring-fuchsia-400" />
                  </div>
                </div>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
}

// Pequeno helper para seta em SVG (evita conflito de import named)
function Arrow({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path d="M5 12h12M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function Content({ m }: { m: any }) {
  if (!m) notFound();

  const total = Number(m?.totalAnalyses ?? 0);
  const avgSim = Number(m?.avgSimilarity ?? 0);
  const avgPercent = Math.max(0, Math.min(100, Math.round(avgSim * 100)));

  return (
    <div className="space-y-8">
      <Hero />

      <section className="grid gap-4 md:grid-template-areas-[ 'a a b' 'c d e' ] md:grid-cols-3">
        <div className="md:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard
              title="Análises realizadas"
              value={total}
              icon={BarChart3}
              hint="Total de relatórios já gerados"
              accent="from-emerald-500 to-teal-500"
            />
            <Card className="relative overflow-hidden border-0 shadow-sm ring-1 ring-black/5 hover:shadow-lg transition-all hover:-translate-y-0.5">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-500 to-rose-500" />
              <CardHeader className="flex items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Similaridade média</CardTitle>
                <span className="rounded-full p-2 bg-gradient-to-br from-amber-500 to-rose-500 text-white shadow-sm">
                  <Gauge className="h-4 w-4" />
                </span>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-2">
                  <div className="text-3xl font-semibold">{avgSim.toFixed(2)}</div>
                  <Badge variant="outline" className="border-amber-300 text-amber-700 bg-amber-50">
                    {avgPercent}%
                  </Badge>
                </div>
                <div className="mt-3">
                  <Progress value={avgPercent} className="h-2 bg-amber-100" />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Percentual calculado a partir da média de similaridade (0–1).
                  </p>
                </div>
              </CardContent>
            </div>

            <StatCard
              title="Base de escolas (modelos)"
              value={<span className="tabular-nums">{/* opcional */}—</span>}
              icon={School}
              hint="Total de escolas modelo disponíveis (exibido via outra métrica, se necessário)"
              accent="from-sky-500 to-cyan-500"
            />

            <Card className="relative overflow-hidden border-0 shadow-sm ring-1 ring-black/5 hover:shadow-lg transition-all hover:-translate-y-0.5">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 to-violet-500" />
              <CardHeader className="flex items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Últimas execuções</CardTitle>
                <span className="rounded-full p-2 bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-sm">
                  <History className="h-4 w-4" />
                </span>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Consulte a aba <Link href="/analyses" className="underline underline-offset-4 hover:text-indigo-600">Histórico</Link> para revisar seus relatórios recentes.
                </p>
                <Link
                  href="/analyses"
                  className="inline-flex items-center gap-1 text-indigo-700 font-medium hover:gap-2 transition-all"
                >
                  Abrir histórico <Arrow />
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* CTA destacado */}
        <div className="md:col-span-1">
          <Card className="h-full flex flex-col justify-between border-0 shadow-sm ring-1 ring-indigo-100 overflow-hidden">
            <div className="bg-gradient-to-br from-indigo-50 to-violet-50 p-6">
              <h3 className="text-xl font-semibold text-indigo-900">Pronto para a próxima análise?</h3>
              <p className="mt-1 text-sm text-indigo-700/80">
                Inicie um novo estudo selecionando a escola de interesse e gere um plano de ação completo.
              </p>
            </div>
            <CardContent className="p-6">
              <Button asChild size="lg" className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow">
                <Link href="/new">
                  <Rocket className="h-5 w-5" />
                  Criar nova análise
                </Link>
              </Button>
              <p className="mt-3 text-xs text-muted-foreground">
                Você será levado à tela de busca para escolher a escola (mín. 5 caracteres).
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Se quiser mais “conteúdo quente”: seção de onboarding/dicas */}
      <section className="grid gap-4 md:grid-cols-3">
        <Card className="border-0 shadow-sm ring-1 ring-black/5 hover:shadow-lg transition-all hover:-translate-y-0.5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              Métricas principais
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>Acompanhe **total de análises** e **similaridade média** para avaliar evolução ao longo do tempo.</p>
            <p>Fique à vontade para expandir o endpoint <code className="bg-muted px-1 rounded">/api/metrics</code> com novos indicadores.</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm ring-1 ring-black/5 hover:shadow-lg transition-all hover:-translate-y-0.5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <School className="h-5 w-5 text-emerald-600" />
              Jornada do usuário
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <ol className="list-decimal list-inside space-y-1">
              <li>Vá em <b>Nova análise</b> e pesquise a escola (≥ 5 caracteres).</li>
              <li>Selecione a escola e crie a análise.</li>
              <li>Acompanhe o processamento na tela de detalhes; atualiza a cada 5s.</li>
            </ol>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm ring-1 ring-black/5 hover:shadow-lg transition-all hover:-translate-y-0.5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-fuchsia-600" />
              Dicas de uso
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>Alimente <code className="bg-muted px-1 rounded">data/teste.csv</code> e <code className="bg-muted px-1 rounded">data/escolas_de_sucesso.csv</code> com seus dados.</p>
            <p>Garanta <code className="bg-muted px-1 rounded">OPENAI_API_KEY</code> no ambiente para análises com LLM.</p>
            <p>Use o <b>Histórico</b> para acessar PDFs e revisitar recomendações.</p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

export default async function Page() {
  const metrics = await getMetrics();
  return (
    <main className="p-6 space-y-8">
      <Suspense fallback={<div className="text-sm text-muted-foreground">Carregando…</div>}>
        <Content m={metrics} />
      </Suspense>
    </main>
  );
}
