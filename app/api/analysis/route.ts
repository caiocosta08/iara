import { NextResponse } from "next/server";
import { readCsvAsObjects } from "@/lib/csv";
import { normalizeMapping, enrichIntrinsics } from "@/lib/analysis";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { index } = await req.json() as { index: number };
  // Carrega CSV básico só pra capturar snapshot do alvo
  const all = readCsvAsObjects("teste_pb.csv");
  const mAll = normalizeMapping(Object.keys(all[0] ?? {}));
  const allE = enrichIntrinsics(all, mAll);

  if (index == null || index < 0 || index >= allE.length)
    return NextResponse.json({ error: "index inválido" }, { status: 400 });

  const inputRow = allE[index];

  const a = await prisma.analysis.create({
    data: {
      schoolName: String(inputRow[mAll["nome"]] ?? ""),
      municipality: String(inputRow[mAll["municipio"]] ?? ""),
      state: String(inputRow[mAll["estado"]] ?? ""),
      targetRow: inputRow as any,
      status: "processing",           // 👈 já nasce processing
      startedAt: new Date(),
      errorMessage: null,
      top5: {},
      plan: {},
      diagnose: {},
      impact: {},
      finance: {},
    }
  });

  // devolve só o id; processamento será disparado na página de detalhes
  return NextResponse.json({ id: a.id });
}
