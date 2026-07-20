"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { actualizarEstadoOrden } from "@/app/actions/actualizar-estado-orden";
import { labelTipoVehiculo } from "@/lib/catalogo/types";
import {
  ESTADOS_PROGRESO,
  labelEstado,
  type EstadoProgreso,
} from "@/lib/seguimiento/types";

export type OrdenMecanico = {
  id: string;
  estado: EstadoProgreso;
  observaciones: string | null;
  created_at: string;
  vehiculo: {
    placa: string;
    marca: string;
    modelo: string;
    tipo_vehiculo: string;
  };
};

type Props = {
  ordenes: OrdenMecanico[];
};

export function ListaOrdenesMecanico({ ordenes: iniciales }: Props) {
  const router = useRouter();
  const [ordenes, setOrdenes] = useState(iniciales);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function cambiarEstado(ordenId: string, estado: EstadoProgreso) {
    setError(null);
    setPendingId(ordenId);
    startTransition(async () => {
      const result = await actualizarEstadoOrden(ordenId, estado);
      setPendingId(null);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setOrdenes((prev) =>
        prev.map((o) =>
          o.id === ordenId ? { ...o, estado: result.estado } : o
        )
      );
      router.refresh();
    });
  }

  if (ordenes.length === 0) {
    return (
      <p className="border border-zinc-200 bg-white px-4 py-8 text-center text-sm text-zinc-500">
        No tienes órdenes activas asignadas.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {error ? (
        <p
          role="alert"
          className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {error}
        </p>
      ) : null}

      <ul className="space-y-4">
        {ordenes.map((orden) => {
          const bloqueado = isPending && pendingId === orden.id;
          return (
            <li
              key={orden.id}
              className="space-y-4 border border-zinc-200 bg-white p-4"
            >
              <div className="space-y-1">
                <p className="font-mono text-xl font-semibold tracking-wide text-zinc-900">
                  {orden.vehiculo.placa}
                </p>
                <p className="text-sm text-zinc-600">
                  {orden.vehiculo.marca} {orden.vehiculo.modelo}
                  <span className="mx-1.5 text-zinc-300">·</span>
                  {labelTipoVehiculo(orden.vehiculo.tipo_vehiculo)}
                </p>
                <p className="text-xs text-zinc-500">
                  Estado actual:{" "}
                  <span className="font-medium text-zinc-800">
                    {labelEstado(orden.estado)}
                  </span>
                </p>
                {orden.observaciones ? (
                  <p className="text-sm text-zinc-500">{orden.observaciones}</p>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {ESTADOS_PROGRESO.map((paso) => {
                  const activo = orden.estado === paso.value;
                  return (
                    <button
                      key={paso.value}
                      type="button"
                      disabled={bloqueado || activo}
                      onClick={() => cambiarEstado(orden.id, paso.value)}
                      className={[
                        "px-3 py-2.5 text-left text-xs font-medium sm:text-sm",
                        activo
                          ? "bg-emerald-700 text-white"
                          : "border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50",
                        bloqueado ? "opacity-60" : "",
                      ].join(" ")}
                    >
                      {paso.label}
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
