import { createClient } from "@/lib/supabase/server";
import { requireMecanico } from "@/lib/auth";
import {
  ListaOrdenesMecanico,
  type OrdenMecanico,
} from "@/components/mecanico/lista-ordenes";
import type { EstadoProgreso } from "@/lib/seguimiento/types";

export const metadata = {
  title: "Mis órdenes | Mecánico",
};

type OrdenRow = {
  id: string;
  estado: string;
  observaciones: string | null;
  created_at: string;
  vehiculos:
    | {
        placa: string;
        marca: string;
        modelo: string;
        tipo_vehiculo: string;
      }
    | {
        placa: string;
        marca: string;
        modelo: string;
        tipo_vehiculo: string;
      }[]
    | null;
};

export default async function MecanicoPage() {
  const perfil = await requireMecanico();
  const supabase = createClient();

  const { data, error } = await supabase
    .from("ordenes_servicio")
    .select(
      `
      id,
      estado,
      observaciones,
      created_at,
      vehiculos (
        placa,
        marca,
        modelo,
        tipo_vehiculo
      )
    `
    )
    .eq("mecanico_id", perfil.id)
    .not("estado", "in", "(entregado,cancelado)")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div
        role="alert"
        className="border border-red-200 bg-red-50 p-4 text-sm text-red-800"
      >
        <p className="font-medium">No se pudieron cargar tus órdenes</p>
        <p className="mt-1">{error.message}</p>
      </div>
    );
  }

  const ordenes: OrdenMecanico[] = [];
  for (const row of (data ?? []) as OrdenRow[]) {
    const vehiculo = Array.isArray(row.vehiculos)
      ? row.vehiculos[0]
      : row.vehiculos;
    if (!vehiculo) continue;
    ordenes.push({
      id: row.id,
      estado: row.estado as EstadoProgreso,
      observaciones: row.observaciones,
      created_at: row.created_at,
      vehiculo,
    });
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Órdenes asignadas
        </h1>
        <p className="text-sm text-zinc-600">
          Cambia el estado con un toque. Se actualiza en vivo en la consulta
          pública por placa.
        </p>
      </header>
      <ListaOrdenesMecanico ordenes={ordenes} />
    </div>
  );
}
