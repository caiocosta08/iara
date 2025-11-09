import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const total = await prisma.analysis.count();
  const rows = await prisma.analysis.findMany({
    orderBy: { createdAt: "desc" }, take: 50, select: { top5: true }
  });
  const sims:number[] = [];
  for (const r of rows) {
    const arr = (r.top5 as any[] ?? []);
    arr.forEach(x=>{
      const s = Number(x?._llm_sim_score ?? NaN);
      if (Number.isFinite(s)) sims.push(s);
    });
  }
  const avgSim = sims.length ? (sims.reduce((a,b)=>a+b,0)/sims.length) : 0;
  return NextResponse.json({ totalAnalyses: total, avgSimilarity: Number(avgSim.toFixed(2)) });
}
