// src/components/school-select.tsx
"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/components/loading-overlay";
import { motion } from "framer-motion";
import { Search, Sparkles } from "lucide-react";

type Item = { index: number; label: string };

export function SchoolSelect() {
  const router = useRouter();
  const { fetchWithLoader } = useLoading();

  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<Item[]>([]);
  const [selected, setSelected] = React.useState<Item | null>(null);
  const [searching, setSearching] = React.useState(false);
  const [creating, setCreating] = React.useState(false);

  async function search() {
    if (query.trim().length < 5 || searching) return;
    setSearching(true);
    try {
      const res = await fetchWithLoader(`/api/schools?query=${encodeURIComponent(query)}`);
      const j = await res.json();
      setResults(j.items ?? []);
      setSelected(null);
    } finally {
      setSearching(false);
    }
  }

  async function createAnalysis() {
    if (!selected || creating) return;
    setCreating(true);
    try {
      const res = await fetchWithLoader("/api/analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ index: Number(selected.index) }),
      });
      const j = await res.json();
      if (j.id) router.push(`/analyses/${j.id}?started=1`);
      else alert("Falha ao iniciar análise: " + (j.error ?? "erro"));
    } finally {
      // navega para a página de detalhes; overlay cuida do feedback
    }
  }
  
  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && query.trim().length >= 5) {
      e.preventDefault();
      search();
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr] items-start">
      {/* Coluna esquerda: busca e lista */}
      <div className="space-y-4">
        <div className="rounded-2xl border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-semibold">Encontrar escola alvo</h2>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Digite pelo menos <b>5 caracteres</b> (nome, município ou UF).
          </p>

          <div className="mt-3 flex gap-2">
            <input
              className="flex-1 rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-200"
              placeholder="Ex.: E.E.E.M João Pessoa — João Pessoa/PB"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
            />
            {query.trim().length >= 5 && (
              <Button
                onClick={search}
                className="shrink-0"
                disabled={searching}
              >
                {searching ? "Pesquisando…" : "Pesquisar"}
              </Button>
            )}
          </div>

          {/* Lista de resultados */}
          <div className="mt-4 max-h-72 overflow-auto rounded-xl border">
            {results.length === 0 && (
              <div className="p-4 text-sm text-gray-500">Nenhum resultado ainda.</div>
            )}
            {results.map((it, idx) => {
              const active = selected?.index === it.index;
              return (
                <motion.button
                  key={it.index}
                  onClick={() => setSelected(it)}
                  className={`w-full text-left px-3 py-2 transition
                    ${active ? "bg-indigo-50 border-l-4 border-indigo-500" : "hover:bg-gray-50"}`}
                  whileHover={{ x: 2 }}
                >
                  <div className="font-medium">{it.label}</div>
                  <div className="text-[11px] text-gray-500">#{idx + 1} da busca</div>
                </motion.button>
              );
            })}
          </div>

          <div className="mt-4 flex gap-2">
            <Button
              onClick={createAnalysis}
              className="w-full"
              disabled={!selected || creating}
            >
              {creating ? "Iniciando…" : "Criar análise"}
            </Button>
          </div>
          {selected && (
            <div className="mt-2 text-xs text-gray-500">
              Selecionada: <span className="font-medium">{selected.label}</span>
            </div>
          )}
        </div>
      </div>

      {/* Coluna direita: globo com lua */}
      <div className="relative rounded-2xl border bg-white shadow-sm p-6 overflow-hidden">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-5 w-5 text-indigo-600" />
          <h3 className="font-semibold">Motor de análise</h3>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Nosso motor cruza a escola alvo com a base de “escolas modelo de sucesso” e gera o plano.
        </p>

        <div className="relative mx-auto my-4 h-56 w-56">
          {/* GLOBO */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 30% 30%, rgba(99,102,241,.35), rgba(99,102,241,.1) 40%, rgba(59,130,246,.08) 70%, rgba(0,0,0,.03) 100%)",
              boxShadow: "inset -20px -10px 40px rgba(0,0,0,.08), 0 8px 20px rgba(99,102,241,.15)",
            }}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
          />

          {/* “MERIDIANOS” */}
          <motion.div
            className="absolute inset-0 rounded-full border border-indigo-200/50"
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 24, ease: "linear" }}
          />
          <div className="absolute inset-6 rounded-full border border-indigo-100/50" />
          <div className="absolute inset-10 rounded-full border border-indigo-100/40" />

          {/* ÓRBITA + LUA */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative h-64 w-64 -m-4">
              <div className="absolute inset-0 rounded-full border border-indigo-200/50" />
              <motion.div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
                style={{ transformOrigin: "0 0" }}
              >
                <div className="translate-x-32">
                  <div className="h-5 w-5 rounded-full bg-indigo-500 shadow ring-2 ring-white" />
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-500">
          Dica: faça sua busca e selecione uma escola para ativar o botão <b>Criar análise</b>.
        </p>
      </div>
    </div>
  );
}
