import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import path from "node:path";

export function readCsvAsObjects(relPath: string) {
  const p = path.join(process.cwd(), "data", relPath);
  const buf = readFileSync(p);
  // tenta UTF-8 / latin1 automaticamente
  const text = buf.toString("utf8");
  return parse(text, {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
  }) as Record<string, string | number>[];
}
