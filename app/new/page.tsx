"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SchoolSelect } from "@/components/school-select";
import { motion } from "framer-motion";

export default function Page() {
    return (
        <main className="p-6 max-w-5xl mx-auto space-y-6">
            <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
            >
                <h1 className="text-3xl font-bold">Criar nova análise</h1>
                <p className="text-sm text-gray-500">Busque pela escola alvo e gere uma análise completa.</p>
            </motion.div>

            <Card className="transition-all hover:shadow-md">
                <CardHeader>
                    <CardTitle>Seleção e preparação</CardTitle>
                </CardHeader>
                <CardContent>
                    <SchoolSelect />
                </CardContent>
            </Card>
        </main>
    );
}
