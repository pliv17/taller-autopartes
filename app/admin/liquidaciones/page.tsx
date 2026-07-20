import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth";
import { formatPrecio } from "@/lib/catalogo/types";
import { LiquidacionesClient } from "@/components/admin/liquidaciones-client";

export const metadata = {
  title: "Liquidaciones | Admin",
};

export type PedidoPendiente = {
  id: string;
  codigo_pedido: string;
  tipo_entrega: string;
  total: number;
  created_at: string;
};

export type OrdenPendiente = {
  id: string;
  placa: string;
  marca: string;
  modelo: string;
  estado: string;
  total_repuestos: number;
  created_at: string;
};

async function fetchPedidosPendientes(supabase: ReturnType<typeof createClient>): Promise<PedidoPendiente[]> {
  // Pedidos que no tienen pago registrado como 'pagado'
  const { data, error } = await supabase
    .from("pedidos")
    .select("id, codigo_pedido, tipo_entrega, total, created_at")
    .eq("estado_pedido", "pendiente")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) return [];
  return data as PedidoPendiente[];
}

async function fetchOrdenesPendientes(supabase: ReturnType<typeof createClient>): Promise<OrdenPendiente[]> {
  // Órdenes de servicio activas sin pago registrado como pagado
  const { data: ordenes, error } = await supabase
    .from("ordenes_servicio")
    .select(`
      id,
      estado,
      created_at,
      vehiculos ( placa, marca, modelo ),
      orden_repuestos ( cantidad, precio_unitario )
    `)
    .not("estado", "in", "(entregado,cancelado)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !ordenes) return [];

  // Filtrar solo las que no tienen pago pagado
  const { data: pagosPagados } = await supabase
    .from("pagos")
    .select("orden_servicio_id")
    .eq("estado_pago", "pagado")
    .not("orden_servicio_id", "is", null);

  const pagadasIds = new Set((pagosPagados ?? []).map((p) => p.orden_servicio_id));

  return ordenes
    .filter((o) => !pagadasIds.has(o.id))
    .map((o) => {
      const vehiculo = Array.isArray(o.vehiculos) ? o.vehiculos[0] : o.vehiculos;
      const repuestos = Array.isArray(o.orden_repuestos) ? o.orden_repuestos : [];
      const total = repuestos.reduce(
        (sum: number, r: { cantidad: number; precio_unitario: number }) =>
          sum + r.cantidad * r.precio_unitario,
        0
      );
      return {
        id: o.id,
        placa: (vehiculo as { placa: string })?.placa ?? "—",
        marca: (vehiculo as { marca: string })?.marca ?? "—",
        modelo: (vehiculo as { modelo: string })?.modelo ?? "—",
        estado: o.estado,
        total_repuestos: total,
        created_at: o.created_at,
      };
    })
    .filter((o) => o.total_repuestos > 0);
}

export default async function LiquidacionesPage() {
  await requireStaff(["admin"]);
  const supabase = createClient();

  const [pedidos, ordenes] = await Promise.all([
    fetchPedidosPendientes(supabase),
    fetchOrdenesPendientes(supabase),
  ]);

  const totalPendiente =
    pedidos.reduce((s, p) => s + p.total, 0) +
    ordenes.reduce((s, o) => s + o.total_repuestos, 0);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-6">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-zinc-900">Liquidaciones</h1>
          <p className="text-sm text-zinc-500">
            Gestión de pagos pendientes — pedidos y órdenes de servicio.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-zinc-500 uppercase tracking-wide">Total pendiente</p>
          <p className="font-mono text-lg font-semibold text-zinc-900">
            {formatPrecio(totalPendiente)}
          </p>
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <dl className="grid grid-cols-2 gap-4">
        <div className="border border-zinc-200 bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Pedidos pendientes
          </dt>
          <dd className="mt-1 text-2xl font-semibold text-zinc-900">
            {pedidos.length}
          </dd>
        </div>
        <div className="border border-zinc-200 bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Órdenes pendientes
          </dt>
          <dd className="mt-1 text-2xl font-semibold text-zinc-900">
            {ordenes.length}
          </dd>
        </div>
      </dl>

      <LiquidacionesClient pedidos={pedidos} ordenes={ordenes} />
    </div>
  );
}
