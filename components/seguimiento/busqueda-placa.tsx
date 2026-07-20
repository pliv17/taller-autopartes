"use client";

import { useCallback, useEffect, useState, useTransition, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { labelTipoVehiculo, formatPrecio } from "@/lib/catalogo/types";
import {
  labelEstado,
  type SeguimientoOrden,
} from "@/lib/seguimiento/types";
import { BarraProgreso } from "@/components/seguimiento/barra-progreso";
import { ModalPago } from "@/components/ordenes/modal-pago";
import { procesarPagoOrdenCulqi } from "@/app/actions/pago-culqi";
import { registrarPagoCaja } from "@/app/actions/admin-pagos";

function parseRepuestos(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  return raw.map((r) => ({
    nombre: String((r as { nombre?: string }).nombre ?? ""),
    cantidad: Number((r as { cantidad?: number }).cantidad ?? 0),
  }));
}

function mapRpcRow(row: Record<string, unknown>): SeguimientoOrden {
  return {
    orden_id: String(row.orden_id ?? ""),
    placa: String(row.placa ?? ""),
    marca: String(row.marca ?? ""),
    modelo: String(row.modelo ?? ""),
    tipo_vehiculo: String(row.tipo_vehiculo ?? ""),
    mecanico: String(row.mecanico ?? ""),
    estado: row.estado as SeguimientoOrden["estado"],
    fecha_ingreso: String(row.fecha_ingreso ?? ""),
    ultima_actualizacion: String(row.ultima_actualizacion ?? ""),
    repuestos: parseRepuestos(row.repuestos),
    pago_estado: String(row.pago_estado ?? "pendiente"),
    total_repuestos: Number(row.total_repuestos ?? 0),
  };
}

export function BusquedaPlaca() {
  const [placa, setPlaca] = useState("");
  const [consulta, setConsulta] = useState("");
  const [resultado, setResultado] = useState<SeguimientoOrden | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [showCulqiModal, setShowCulqiModal] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const supabase = createClient();
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: perfil } = await supabase
          .from("usuarios")
          .select("rol")
          .eq("id", user.id)
          .single();
        if (perfil?.rol === "admin") {
          setIsAdmin(true);
        }
      }
    }
    checkAdmin();
  }, []);

  async function handlePagoCaja() {
    if (!resultado) return;
    setError(null);
    startTransition(async () => {
      const res = await registrarPagoCaja({
        ordenServicioId: resultado.orden_id,
        monto: resultado.total_repuestos ?? 0,
      });
      if (!res.ok) {
        setError(res.error);
      } else {
        void buscar(consulta || resultado.placa);
      }
    });
  }

  const buscar = useCallback(async (placaInput: string) => {
    const normalizada = placaInput.trim().toUpperCase();
    if (!normalizada) {
      setError("Ingresa un número de placa.");
      setResultado(null);
      return;
    }

    setError(null);
    setMensaje(null);

    const supabase = createClient();
    const started = performance.now();
    const { data, error: rpcError } = await supabase.rpc(
      "buscar_orden_por_placa",
      { p_placa: normalizada }
    );
    const elapsed = Math.round(performance.now() - started);

    if (rpcError) {
      setResultado(null);
      setError(rpcError.message);
      return;
    }

    const rows = (data ?? []) as Record<string, unknown>[];
    if (!rows.length) {
      setResultado(null);
      setMensaje(`No hay una orden activa para la placa ${normalizada}.`);
      return;
    }

    setResultado(mapRpcRow(rows[0]));
    setConsulta(normalizada);
    if (elapsed > 1000) {
      console.warn(`Búsqueda por placa tomó ${elapsed}ms`);
    }
  }, []);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(() => {
      void buscar(placa);
    });
  }

  // Realtime: al cambiar estado de la orden, refrescar vía RPC (sin datos sensibles)
  useEffect(() => {
    if (!resultado?.orden_id && !consulta) return;

    const supabase = createClient();
    const ordenId = resultado?.orden_id;
    const placaActiva = consulta || resultado?.placa;

    const channel = supabase
      .channel(`seguimiento-${ordenId || placaActiva}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "ordenes_servicio",
          ...(ordenId ? { filter: `id=eq.${ordenId}` } : {}),
        },
        () => {
          if (placaActiva) void buscar(placaActiva);
        }
      )
      .subscribe((status) => {
        setLive(status === "SUBSCRIBED");
      });

    return () => {
      void supabase.removeChannel(channel);
      setLive(false);
    };
  }, [resultado?.orden_id, consulta, resultado?.placa, buscar]);

  return (
    <section className="mx-auto max-w-lg space-y-4">
      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Consulta tu vehículo
          </span>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={placa}
              onChange={(e) => setPlaca(e.target.value.toUpperCase())}
              placeholder="Ej: MTX-101"
              autoComplete="off"
              autoCapitalize="characters"
              className="min-w-0 flex-1 border border-zinc-300 bg-white px-3 py-3 font-mono text-sm uppercase outline-none focus:border-zinc-900"
              aria-label="Número de placa"
            />
            <button
              type="submit"
              disabled={isPending}
              className="w-full shrink-0 bg-zinc-900 px-4 py-3 text-sm font-medium text-white hover:bg-zinc-800 disabled:bg-zinc-400 sm:w-auto"
            >
              {isPending ? "…" : "Buscar"}
            </button>
          </div>
        </label>
      </form>

      {error ? (
        <p
          role="alert"
          className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {error}
        </p>
      ) : null}

      {mensaje ? (
        <p className="border border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-600">
          {mensaje}
        </p>
      ) : null}

      {resultado ? (
        <article className="space-y-5 border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <p className="font-mono text-2xl font-semibold tracking-wide text-zinc-900">
                {resultado.placa}
              </p>
              <p className="text-sm text-zinc-600">
                {resultado.marca} {resultado.modelo}
                <span className="mx-1.5 text-zinc-300">·</span>
                {labelTipoVehiculo(resultado.tipo_vehiculo)}
              </p>
            </div>
            <span
              className={`shrink-0 text-[10px] uppercase tracking-wide ${
                live ? "text-emerald-700" : "text-zinc-400"
              }`}
            >
              {live ? "En vivo" : "Conectando…"}
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Mecánico a cargo
            </p>
            <p className="text-sm font-medium text-zinc-900">
              {resultado.mecanico}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Estado
              </p>
              <p className="text-sm font-medium text-zinc-900">
                {labelEstado(resultado.estado)}
              </p>
            </div>
            <BarraProgreso estado={resultado.estado} />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Repuestos instalados
            </p>
            {resultado.repuestos.length === 0 ? (
              <p className="text-sm text-zinc-500">
                Aún no se registran repuestos en esta orden.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100 border-y border-zinc-100">
                {resultado.repuestos.map((r, i) => (
                  <li
                    key={`${r.nombre}-${i}`}
                    className="flex justify-between gap-3 py-2 text-sm"
                  >
                    <span className="text-zinc-800">{r.nombre}</span>
                    <span className="tabular-nums text-zinc-500">
                      ×{r.cantidad}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Sección de pagos */}
          <div className="border-t border-zinc-200 pt-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Total repuestos
                </p>
                <p className="font-mono text-lg font-semibold text-zinc-900">
                  {formatPrecio(resultado.total_repuestos ?? 0)}
                </p>
              </div>
              <span
                className={`text-xs font-medium uppercase tracking-wide px-2 py-1 ${
                  resultado.pago_estado === "pagado"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {resultado.pago_estado === "pagado" ? "Pagado" : "Pago pendiente"}
              </span>
            </div>

            {resultado.pago_estado !== "pagado" && resultado.total_repuestos && resultado.total_repuestos > 0 && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowCulqiModal(true)}
                  className="w-full bg-zinc-900 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
                >
                  Pagar con Tarjeta (Culqi)
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handlePagoCaja}
                    className="w-full border border-zinc-300 bg-white py-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-100 transition-colors disabled:bg-zinc-300 disabled:text-zinc-500"
                  >
                    {isPending ? "Procesando…" : "Marcar Pago en Caja (Admin)"}
                  </button>
                )}
              </div>
            )}

            {resultado.pago_estado === "pagado" && (
              <p className="text-xs text-zinc-500">
                ✓ El pago de esta orden ha sido registrado correctamente.
              </p>
            )}
          </div>
        </article>
      ) : null}

      {showCulqiModal && resultado && (
        <ModalPago
          monto={resultado.total_repuestos ?? 0}
          onPay={async () => {
            return await procesarPagoOrdenCulqi(resultado.orden_id, resultado.total_repuestos ?? 0);
          }}
          onSuccess={() => {
            setShowCulqiModal(false);
            void buscar(consulta || resultado.placa);
          }}
          onClose={() => setShowCulqiModal(false)}
        />
      )}
    </section>
  );
}
