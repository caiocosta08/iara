import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

async function getMetrics() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/metrics`, { cache: "no-store" });
    console.log({ res })
    return res.json();
}

export default async function Page() {
    const m = await getMetrics();
    console.log({ m })
    return (
        <main className="p-6 space-y-6">
            <h1 className="text-3xl font-bold">🧠 IARA — Dashboard</h1>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md"><CardHeader><CardTitle>Analises realizadas</CardTitle></CardHeader>
                    <CardContent><p className="text-3xl font-semibold">{m.totalAnalyses ?? 0}</p></CardContent></Card>
                <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md"><CardHeader><CardTitle>Similaridade média</CardTitle></CardHeader>
                    <CardContent><p className="text-3xl font-semibold">{m.avgSimilarity ?? 0}</p></CardContent></Card>
            </div>
        </main>
    );
}