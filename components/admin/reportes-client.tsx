"use client";

import { useState } from "react";
import { GraficoIngresos, type DatoIngreso } from "./grafico-ingresos";

type Props = {
  porDia: DatoIngreso[];
  porSemana: DatoIngreso[];
  porMes: DatoIngreso[];
};

type Periodo = "dia" | "semana" | "mes";

const TABS: { value: Periodo; label: string; desc: string }[] = [
  { value: "dia", label: "Por día", desc: "Últimos 30 días" },
  { value: "semana", label: "Por semana", desc: "Últimas 12 semanas" },
  { value: "mes", label: "Por mes", desc: "Últimos 12 meses" },
];

export function ReportesClient({ porDia, porSemana, porMes }: Props) {
  const [periodo, setPeriodo] = useState<Periodo>("dia");

  const datos = periodo === "dia" ? porDia : periodo === "semana" ? porSemana : porMes;
  const tab = TABS.find((t) => t.value === periodo)!;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-zinc-800">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setPeriodo(t.value)}
            className={`flex-1 px-5 py-3 text-sm font-medium transition-colors ${
              periodo === t.value
                ? "border-b-2 border-indigo-500 text-indigo-400 bg-indigo-900/10"
                : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-6 py-6">
        <p className="text-xs text-zinc-500 mb-4">{tab.desc}</p>
        <GraficoIngresos datos={datos} periodo={periodo} />
      </div>
    </div>
  );
}
