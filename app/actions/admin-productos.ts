"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getPerfilActual } from "@/lib/auth";

export type CategoriaProducto =
  | "llantas"
  | "focos"
  | "timones"
  | "aceite"
  | "tubo_escape";
export type TipoVehiculo = "mototaxi" | "moto_lineal" | "auto";

export type ProductoInput = {
  nombre: string;
  descripcion?: string;
  categoria: CategoriaProducto;
  tipo_vehiculo: TipoVehiculo;
  precio: number;
  stock: number;
  imagen_url?: string;
  activo?: boolean;
};

export type ActionResult =
  | { ok: true; mensaje?: string }
  | { ok: false; error: string };

async function requireAdmin() {
  const perfil = await getPerfilActual();
  if (!perfil || perfil.rol !== "admin") {
    return null;
  }
  return perfil;
}

export async function crearProducto(
  input: ProductoInput
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "No autorizado." };

  const nombre = input.nombre?.trim();
  if (!nombre) return { ok: false, error: "El nombre es obligatorio." };
  if (!input.precio || input.precio < 0)
    return { ok: false, error: "Precio inválido." };
  if (input.stock < 0) return { ok: false, error: "Stock inválido." };

  const supabase = createClient();
  const { error } = await supabase.from("productos").insert({
    nombre,
    descripcion: input.descripcion?.trim() || null,
    categoria: input.categoria,
    tipo_vehiculo: input.tipo_vehiculo,
    precio: input.precio,
    stock: input.stock,
    imagen_url: input.imagen_url?.trim() || null,
    activo: input.activo ?? true,
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  return { ok: true, mensaje: "Producto creado correctamente." };
}

export async function actualizarProducto(
  id: string,
  input: Partial<ProductoInput>
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "No autorizado." };

  const supabase = createClient();
  const updates: Record<string, unknown> = {};
  if (input.nombre !== undefined) updates.nombre = input.nombre.trim();
  if (input.descripcion !== undefined)
    updates.descripcion = input.descripcion.trim() || null;
  if (input.categoria !== undefined) updates.categoria = input.categoria;
  if (input.tipo_vehiculo !== undefined)
    updates.tipo_vehiculo = input.tipo_vehiculo;
  if (input.precio !== undefined) updates.precio = input.precio;
  if (input.stock !== undefined) updates.stock = input.stock;
  if (input.imagen_url !== undefined)
    updates.imagen_url = input.imagen_url.trim() || null;
  if (input.activo !== undefined) updates.activo = input.activo;

  const { error } = await supabase
    .from("productos")
    .update(updates)
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  return { ok: true, mensaje: "Producto actualizado correctamente." };
}

export async function eliminarProducto(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "No autorizado." };

  const supabase = createClient();
  // Soft-delete: marcar como inactivo en lugar de eliminar físicamente
  const { error } = await supabase
    .from("productos")
    .update({ activo: false })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  return { ok: true, mensaje: "Producto desactivado." };
}

export async function restaurarProducto(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "No autorizado." };

  const supabase = createClient();
  const { error } = await supabase
    .from("productos")
    .update({ activo: true })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/productos");
  return { ok: true, mensaje: "Producto restaurado." };
}
