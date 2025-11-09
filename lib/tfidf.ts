type Doc = string[];
function tokenize(s: string) {
  return (s || "").toLowerCase().split(/[^a-z0-9á-úà-ùç]+/i).filter(Boolean);
}

export function corpusFromRows(rows: Record<string, any>[], maker: (r: any)=>string): Doc[] {
  return rows.map(r => tokenize(maker(r)));
}

export function buildVocab(docs: Doc[]) {
  const vocab = new Map<string, number>();
  let i = 0;
  for (const d of docs) for (const t of new Set(d)) {
    if (!vocab.has(t)) vocab.set(t, i++);
  }
  return vocab;
}

export function idfVector(docs: Doc[], vocab: Map<string, number>) {
  const N = docs.length;
  const df = new Float64Array(vocab.size);
  for (const d of docs) {
    const seen = new Set<number>();
    for (const t of d) {
      const idx = vocab.get(t);
      if (idx !== undefined && !seen.has(idx)) {
        seen.add(idx); df[idx] += 1;
      }
    }
  }
  const idf = new Float64Array(vocab.size);
  for (let i=0;i<idf.length;i++) idf[i] = Math.log((N + 1) / (df[i] + 1)) + 1;
  return idf;
}

export function tfidfVector(tokens: string[], vocab: Map<string,number>, idf: Float64Array) {
  const tf = new Float64Array(vocab.size);
  for (const t of tokens) {
    const i = vocab.get(t);
    if (i !== undefined) tf[i] += 1;
  }
  // l2 normalize
  let norm = 0;
  for (let i=0;i<tf.length;i++) { tf[i] = tf[i]*idf[i]; norm += tf[i]*tf[i]; }
  norm = Math.sqrt(norm) || 1;
  for (let i=0;i<tf.length;i++) tf[i] /= norm;
  return tf;
}

export function cosine(a: Float64Array, b: Float64Array) {
  let s = 0;
  for (let i=0;i<a.length;i++) s += a[i]*b[i];
  return s;
}

export function makeBlob(row: Record<string, any>, m: Record<string, string>) {
  const cand: string[] = [];
  const push = (k: string) => { const col = m[k]; if (col && row[col]) cand.push(String(row[col])); };
  ["nome","estado","municipio","etapa","rede","bairro"].forEach(push);
  ["ideb","aprovacao","abandono","reprovacao","distorcao","alunos","salas"].forEach(k=>{
    const col = m[k]; if (col && row[col]!=null) cand.push(`${k}:${row[col]}`);
  });
  return cand.join(" | ");
}

export const tokenizeStr = tokenize;
