"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getPerfilActual } from "@/lib/auth";
import {
  ESTADOS_PROGRESO,
  type EstadoProgreso,
} from "@/lib/seguimiento/types";

export type ActualizarEstadoResult =
  | { ok: true; estado: EstadoProgreso }
  | { ok: false; error: string };

const ESTADOS_VALIDOS = new Set<string>(
  ESTADOS_PROGRESO.map((e) => e.value)
);

export async function actualizarEstadoOrden(
  ordenId: string,
  estado: string
): Promise<ActualizarEstadoResult> {
  const perfil = await getPerfilActual();
  if (!perfil || perfil.rol !== "mecanico") {
    return { ok: false, error: "No autorizado." };
  }

  if (!ordenId?.trim()) {
    return { ok: false, error: "Orden inválida." };
  }

  if (!ESTADOS_VALIDOS.has(estado)) {
    return { ok: false, error: "Estado inválido." };
  }

  const nuevoEstado = estado as EstadoProgreso;
  const supabase = createClient();

  const { data, error } = await supabase
    .from("ordenes_servicio")
    .update({ estado: nuevoEstado })
    .eq("id", ordenId)
    .eq("mecanico_id", perfil.id)
    .select("id, estado")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }

  if (!data) {
    return {
      ok: false,
      error: "No se pudo actualizar. La orden no está asignada a ti.",
    };
  }

  revalidatePath("/mecanico");
  return { ok: true, estado: data.estado as EstadoProgreso };
}
