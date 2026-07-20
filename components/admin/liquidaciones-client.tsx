"use client";

import { useState, useTransition } from "react";
import { formatPrecio } from "@/lib/catalogo/types";
import { registrarPagoCaja } from "@/app/actions/admin-pagos";
import type { PedidoPendiente, OrdenPendiente } from "@/app/admin/liquidaciones/page";

type Props = {
  pedidos: PedidoPendiente[];
  ordenes: OrdenPendiente[];
};

const LABEL_ESTADO: Record<string, string> = {
  recibido: "Recibido",
  en_diagnostico: "En diagnóstico",
  en_reparacion: "En reparación",
  listo_entrega: "Listo para entrega",
};

export function LiquidacionesClient({ pedidos, ordenes }: Props) {
  const [tab, setTab] = useState<"pedidos" | "ordenes">("pedidos");
  const [procesando, setProcesando] = useState<string | null>(null);
  const [mensajes, setMensajes] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  async function pagarEnCaja(tipo: "pedido" | "orden", id: string, monto: number) {
    setProcesando(id);
    setMensajes((prev) => ({ ...prev, [id]: "" }));

    startTransition(async () => {
      const res = await registrarPagoCaja(
        tipo === "pedido"
          ? { pedidoId: id, monto }
          : { ordenServicioId: id, monto }
      );

      if (!res.ok) {
        setMensajes((prev) => ({ ...prev, [id]: `Error: ${res.error}` }));
      } else {
        setMensajes((prev) => ({
          ...prev,
          [id]: "✓ Pago en caja registrado. Recargando…",
        }));
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
      setProcesando(null);
    });
  }

  const tabs: { id: typeof tab; label: string; count: number }[] = [
    { id: "pedidos", label: "Pedidos del Catálogo", count: pedidos.length },
    { id: "ordenes", label: "Órdenes de Servicio", count: ordenes.length },
  ];

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-zinc-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.id
                ? "border-b-2 border-zinc-900 text-zinc-900"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            {t.label}
            <span
              className={`ml-2 text-xs px-1.5 py-0.5 ${
                tab === t.id ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Pedidos del catálogo */}
      {tab === "pedidos" && (
        <div className="space-y-3">
          {pedidos.length === 0 ? (
            <p className="border border-zinc-200 bg-white px-4 py-6 text-center text-sm text-zinc-500">
              No hay pedidos con pago pendiente.
            </p>
          ) : (
            pedidos.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-4 border border-zinc-200 bg-white px-4 py-3"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-mono text-sm font-semibold text-zinc-900">
                    {p.codigo_pedido}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {p.tipo_entrega === "delivery" ? "Delivery" : "Recojo en local"} ·{" "}
                    {new Date(p.created_at).toLocaleDateString("es-PE")}
                  </p>
                  {mensajes[p.id] && (
                    <p className="text-xs text-emerald-700">{mensajes[p.id]}</p>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-sm font-semibold text-zinc-900">
                    {formatPrecio(p.total)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isPending || procesando === p.id}
                  onClick={() => pagarEnCaja("pedido", p.id, p.total)}
                  className="shrink-0 border border-zinc-900 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-900 hover:text-white transition-colors disabled:border-zinc-300 disabled:text-zinc-400"
                >
                  {procesando === p.id ? "…" : "Pago en Caja"}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Órdenes de servicio */}
      {tab === "ordenes" && (
        <div className="space-y-3">
          {ordenes.length === 0 ? (
            <p className="border border-zinc-200 bg-white px-4 py-6 text-center text-sm text-zinc-500">
              No hay órdenes de servicio con repuestos pendientes de pago.
            </p>
          ) : (
            ordenes.map((o) => (
              <div
                key={o.id}
                className="flex items-center gap-4 border border-zinc-200 bg-white px-4 py-3"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-mono text-sm font-semibold text-zinc-900">
                    {o.placa}
                  </p>
                  <p className="text-xs text-zinc-600">
                    {o.marca} {o.modelo}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {LABEL_ESTADO[o.estado] ?? o.estado} ·{" "}
                    {new Date(o.created_at).toLocaleDateString("es-PE")}
                  </p>
                  {mensajes[o.id] && (
                    <p className="text-xs text-emerald-700">{mensajes[o.id]}</p>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-sm font-semibold text-zinc-900">
                    {formatPrecio(o.total_repuestos)}
                  </p>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-wide">
                    repuestos
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isPending || procesando === o.id}
                  onClick={() => pagarEnCaja("orden", o.id, o.total_repuestos)}
                  className="shrink-0 border border-zinc-900 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-900 hover:text-white transition-colors disabled:border-zinc-300 disabled:text-zinc-400"
                >
                  {procesando === o.id ? "…" : "Pago en Caja"}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
