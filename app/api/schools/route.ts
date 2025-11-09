// src/app/api/schools/route.ts
import { NextResponse } from "next/server";
import { readCsvAsObjects } from "@/lib/csv";
import { normalizeMapping, enrichIntrinsics } from "@/lib/analysis";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("query") || "").trim().toLowerCase();

  const all = readCsvAsObjects("teste_pb.csv");
  const m = normalizeMapping(Object.keys(all[0] ?? {}));
  const rows = enrichIntrinsics(all, m);

  const items = rows.map((r, i) => ({
    index: i,
    label: [r[m.nome], r[m.municipio], r[m.estado]].filter(Boolean).join(" — "),
  }));

  const filtered = q.length
    ? items.filter(it => it.label.toLowerCase().includes(q))
    : items;

  return NextResponse.json({ mapping: m, items: filtered.slice(0, 300) });
}
