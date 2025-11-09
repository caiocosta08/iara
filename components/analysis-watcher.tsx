"use client";
import * as React from "react";

type Props = { id: string; initial: any };

export function AnalysisWatcher({ id, initial }: Props) {
    const [data, setData] = React.useState<any>(initial);
    const [kicking, setKicking] = React.useState(false);

    // dispara o processamento pesado uma única vez (se necessário)
    React.useEffect(() => {
        const url = new URL(window.location.href);
        const started = url.searchParams.get("started") === "1";
        if ((started || data?.status === "processing") && !kicking) {
            setKicking(true);
            // fire-and-forget; não aguardamos a resposta
            fetch("/api/analysis/process", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            }).catch(() => { /* silencioso */ });
        }
    }, [id, data?.status, kicking]);

    // polling a cada 5s até status "completed" ou "failed"
    React.useEffect(() => {
        let timer: any;
        async function poll() {
            try {
                const res = await fetch(`/api/analysis/${id}`, { cache: "no-store" });
                if (res.ok) {
                    const j = await res.json();
                    setData(j);
                    if (j.status === "completed" || j.status === "failed") return; // para polling
                }
            } catch { }
            timer = setTimeout(poll, 5000);
        }
        if (data?.status !== "completed" && data?.status !== "failed") {
            timer = setTimeout(poll, 5000);
        }
        return () => clearTimeout(timer);
    }, [id, data?.status]);

    // UI: enquanto processa, mostre skeletons/feedback
    if (data?.status !== "completed") {
        return (
            <div className="space-y-4">
                <div className="text-sm">Status: <b>{data?.status ?? "pending"}</b></div>
                <div className="animate-pulse space-y-3">
                    <div className="h-6 bg-gray-200 rounded" />
                    <div className="h-6 bg-gray-200 rounded" />
                    <div className="h-24 bg-gray-200 rounded" />
                </div>
                <p className="text-xs opacity-70">Atualizando automaticamente a cada 5s…</p>
                {data?.errorMessage && <p className="text-xs text-red-600">Erro: {data.errorMessage}</p>}
            </div>
        );
    }

    // quando concluir, renderize um "noop" — o conteúdo SSR já está na página
    return null;
}
