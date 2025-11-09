import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function Page() {
    const items = await prisma.analysis.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
    return (
        <main className="p-6 space-y-6">
            <h1 className="text-3xl font-bold">Histórico de análises</h1>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((a: any) => (
                    <Card key={a.id}><CardHeader><CardTitle>
                        {a.schoolName}
                        {a.status && <span className="ml-2 text-xs px-2 py-0.5 rounded bg-gray-100 border">
                            {a.status}
                        </span>}
                    </CardTitle></CardHeader>
                        <CardContent>
                            <p className="text-sm opacity-70">{a.municipality} / {a.state}</p>
                            <Link className="underline mt-2 inline-block" href={`/analyses/${a.id}`}>ver detalhes →</Link>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </main>
    );
}
