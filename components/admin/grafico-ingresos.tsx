"use client";

import { useMemo } from "react";

export type DatoIngreso = {
  fecha: string; // ISO date string
  monto: number;
  cantidad: number;
};

type Props = {
  datos: DatoIngreso[];
  periodo: "dia" | "semana" | "mes";
};

function formatLabel(fecha: string, periodo: "dia" | "semana" | "mes") {
  const d = new Date(fecha + "T00:00:00");
  if (periodo === "dia") {
    return d.toLocaleDateString("es-PE", { day: "2-digit", month: "short" });
  }
  if (periodo === "semana") {
    return d.toLocaleDateString("es-PE", { day: "2-digit", month: "short" });
  }
  return d.toLocaleDateString("es-PE", { month: "short", year: "2-digit" });
}

export function GraficoIngresos({ datos, periodo }: Props) {
  const maxMonto = useMemo(
    () => Math.max(...datos.map((d) => d.monto), 1),
    [datos]
  );

  const total = useMemo(
    () => datos.reduce((acc, d) => acc + d.monto, 0),
    [datos]
  );
  const totalOps = useMemo(
    () => datos.reduce((acc, d) => acc + d.cantidad, 0),
    [datos]
  );
  const promedio = datos.length > 0 ? total / datos.length : 0;

  if (datos.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-zinc-500">
        Sin datos para este período.
      </div>
    );
  }

  return (
    <div>
      {/* Resumen */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            Total ingresos
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-400">
            S/{" "}
            {total.toLocaleString("es-PE", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            N° operaciones
          </p>
          <p className="mt-1 text-xl font-bold text-zinc-100">{totalOps}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            Promedio{" "}
            {periodo === "dia" ? "diario" : periodo === "semana" ? "semanal" : "mensual"}
          </p>
          <p className="mt-1 text-xl font-bold text-zinc-100">
            S/{" "}
            {promedio.toLocaleString("es-PE", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        </div>
      </div>

      {/* Gráfico de barras SVG-less (puro CSS) */}
      <div className="space-y-3">
        {datos.map((d) => {
          const pct = maxMonto > 0 ? (d.monto / maxMonto) * 100 : 0;
          return (
            <div key={d.fecha} className="flex items-center gap-3">
              <span className="w-20 text-right text-xs text-zinc-500 shrink-0">
                {formatLabel(d.fecha, periodo)}
              </span>
              <div className="flex-1 bg-zinc-800 rounded-full h-6 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-28 text-xs text-zinc-300 font-mono shrink-0">
                S/{" "}
                {d.monto.toLocaleString("es-PE", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                <span className="text-zinc-600">({d.cantidad})</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
