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
  { value: "dia", label: "Por día", desc: "Últimos 30 días con operaciones" },
  { value: "semana", label: "Por semana", desc: "Últimas 12 semanas con operaciones" },
  { value: "mes", label: "Por mes", desc: "Últimos 12 meses con operaciones" },
];

export function ReportesClient({ porDia, porSemana, porMes }: Props) {
  const [periodo, setPeriodo] = useState<Periodo>("dia");

  const datos = periodo === "dia" ? porDia : periodo === "semana" ? porSemana : porMes;
  const tab = TABS.find((t) => t.value === periodo)!;

  return (
    <div className="border border-zinc-200 bg-white">
      {/* Tabs */}
      <div className="flex border-b border-zinc-200">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setPeriodo(t.value)}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              periodo === t.value
                ? "border-b-2 border-zinc-900 text-zinc-900 bg-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-4">
        <p className="text-xs text-zinc-500">{tab.desc}</p>
        <GraficoIngresos datos={datos} periodo={periodo} />
      </div>
    </div>
  );
}
