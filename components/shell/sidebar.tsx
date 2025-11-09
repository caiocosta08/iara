"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, PlusCircle, History } from "lucide-react";
import * as React from "react";
import { motion } from "framer-motion";

type Item = { href: string; label: string; icon: React.ComponentType<any> };

const NAV: Item[] = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/new", label: "Nova análise", icon: PlusCircle },
    { href: "/analyses", label: "Histórico", icon: History },
];

export function Sidebar() {
    const pathname = usePathname();
    return (
        <aside className="fixed inset-y-0 left-0 w-[240px] border-r bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/60">
            <div className="h-14 flex items-center px-4 border-b">
                <div className="text-lg font-bold tracking-tight">
                    <span className="text-indigo-600">IA</span>RA
                </div>
            </div>

            <nav className="p-3 space-y-1">
                {NAV.map(({ href, label, icon: Icon }) => {
                    const active = pathname === href || (href !== "/" && pathname.startsWith(href));
                    return (
                        <Link key={href} href={href}
                            className={`group flex items-center gap-3 px-3 py-2 rounded-xl transition
                         ${active
                                    ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                                    : "text-gray-700 hover:bg-gray-50"
                                }`}>
                            <div className="relative">
                                {active && (
                                    <motion.span
                                        layoutId="pill"
                                        className="absolute -inset-2 rounded-xl bg-indigo-100"
                                        transition={{ type: "spring", stiffness: 400, damping: 35 }}
                                    />
                                )}
                                <Icon className="relative h-5 w-5
                                 transition-transform duration-200
                                 group-hover:-translate-y-0.5" />
                            </div>
                            <span className="relative font-medium">{label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto p-3 text-[11px] text-gray-500 hidden lg:block">
                <span className="opacity-80">Dica:</span> passe o mouse nos itens para micro animações.
            </div>
        </aside>
    );
}
