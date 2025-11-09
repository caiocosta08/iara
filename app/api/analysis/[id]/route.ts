import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ⬇️ params também chega como Promise aqui
export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;               // ✅ await antes de usar
  const a = await prisma.analysis.findUnique({ where: { id } });
  if (!a) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(a);
}