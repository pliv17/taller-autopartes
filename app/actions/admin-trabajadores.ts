"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getPerfilActual } from "@/lib/auth";

export type RolTrabajador = "admin" | "recepcionista" | "mecanico";

export type TrabajadorInput = {
  nombre_completo: string;
  telefono?: string;
  rol: RolTrabajador;
  activo?: boolean;
};

export type ActionResult =
  | { ok: true; mensaje?: string }
  | { ok: false; error: string };

async function requireAdmin() {
  const perfil = await getPerfilActual();
  if (!perfil || perfil.rol !== "admin") return null;
  return perfil;
}

export async function actualizarTrabajador(
  id: string,
  input: Partial<TrabajadorInput>
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "No autorizado." };

  const supabase = createClient();
  const updates: Record<string, unknown> = {};
  if (input.nombre_completo !== undefined)
    updates.nombre_completo = input.nombre_completo.trim();
  if (input.telefono !== undefined)
    updates.telefono = input.telefono.trim() || null;
  if (input.rol !== undefined) updates.rol = input.rol;
  if (input.activo !== undefined) updates.activo = input.activo;

  const { error } = await supabase
    .from("usuarios")
    .update(updates)
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/trabajadores");
  return { ok: true, mensaje: "Trabajador actualizado." };
}

export async function toggleActivoTrabajador(
  id: string,
  activo: boolean
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "No autorizado." };

  const supabase = createClient();
  const { error } = await supabase
    .from("usuarios")
    .update({ activo })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/trabajadores");
  return {
    ok: true,
    mensaje: activo ? "Trabajador activado." : "Trabajador desactivado.",
  };
}
