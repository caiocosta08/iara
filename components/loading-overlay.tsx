"use client";
import * as React from "react";
import { createPortal } from "react-dom";

type Ctx = {
    show: () => void;
    hide: () => void;
    fetchWithLoader: (input: RequestInfo, init?: RequestInit) => Promise<Response>;
    busyCount: number;
};
const LoadingCtx = React.createContext<Ctx | null>(null);

export function useLoading() {
    const ctx = React.useContext(LoadingCtx);
    if (!ctx) throw new Error("useLoading must be used within <LoadingProvider>");
    return ctx;
}

export function LoadingProvider({ children }: { children: React.ReactNode }) {
    const [busyCount, setBusy] = React.useState(0);

    const show = React.useCallback(() => setBusy((v) => v + 1), []);
    const hide = React.useCallback(() => setBusy((v) => Math.max(0, v - 1)), []);

    const fetchWithLoader = React.useCallback(async (input: RequestInfo, init?: RequestInit) => {
        show();
        try {
            return await fetch(input, init);
        } finally {
            hide();
        }
    }, [show, hide]);

    return (
        <LoadingCtx.Provider value={{ show, hide, fetchWithLoader, busyCount }}>
            {children}
            <GlobalOverlay visible={busyCount > 0} />
        </LoadingCtx.Provider>
    );
}

function GlobalOverlay({ visible }: { visible: boolean }) {
    if (typeof document === "undefined") return null;
    return createPortal(
        <div
            className={`fixed inset-0 z-[9999] transition-opacity duration-200
                  ${visible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
            <div className="absolute inset-0 bg-black/35 backdrop-blur-[2px]" />
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="rounded-2xl border bg-white shadow-xl px-6 py-4 flex items-center gap-3">
                    <Spinner />
                    <div>
                        <div className="font-semibold">Carregando…</div>
                        <div className="text-xs text-gray-500">Aguarde, estamos processando sua solicitação.</div>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}

function Spinner() {
    return (
        <svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4A4 4 0 008 12H4z" />
        </svg>
    );
}
