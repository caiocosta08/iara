export function safeLower(v: unknown) {
  try { return String(v ?? "").trim().toLowerCase(); } catch { return ""; }
}
export function asNumber(x: unknown): number | null {
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
}
