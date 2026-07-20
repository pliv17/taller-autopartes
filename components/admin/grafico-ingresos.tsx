"use client";

import { useMemo } from "react";
import { formatPrecio } from "@/lib/catalogo/types";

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
      <div className="border border-zinc-200 bg-white px-4 py-8 text-center text-sm text-zinc-500">
        Sin datos para este período.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Resumen */}
      <dl className="grid grid-cols-3 gap-px border border-zinc-200 bg-zinc-200">
        <div className="bg-white px-4 py-3">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Total ingresos
          </dt>
          <dd className="mt-1 text-xl font-semibold text-emerald-700">
            {formatPrecio(total)}
          </dd>
        </div>
        <div className="bg-white px-4 py-3">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Operaciones
          </dt>
          <dd className="mt-1 text-xl font-semibold text-zinc-900">
            {totalOps}
          </dd>
        </div>
        <div className="bg-white px-4 py-3">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Promedio
          </dt>
          <dd className="mt-1 text-xl font-semibold text-zinc-900">
            {formatPrecio(promedio)}
          </dd>
        </div>
      </dl>

      {/* Gráfico de barras */}
      <div className="space-y-3">
        {datos.map((d) => {
          const pct = maxMonto > 0 ? (d.monto / maxMonto) * 100 : 0;
          return (
            <div key={d.fecha} className="flex items-center gap-3">
              <span className="w-20 text-right text-xs text-zinc-500 shrink-0">
                {formatLabel(d.fecha, periodo)}
              </span>
              <div className="flex-1 bg-zinc-100 h-6 border border-zinc-200">
                <div
                  className="h-full bg-zinc-900 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-32 text-xs text-zinc-900 font-mono shrink-0">
                {formatPrecio(d.monto)}{" "}
                <span className="text-zinc-400">({d.cantidad})</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
