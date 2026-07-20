"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getPerfilActual } from "@/lib/auth";

export type ActionResult =
  | { ok: true; mensaje?: string }
  | { ok: false; error: string };

async function requireAdmin() {
  const perfil = await getPerfilActual();
  if (!perfil || perfil.rol !== "admin") return null;
  return perfil;
}

export async function registrarPagoCaja(params: {
  ordenServicioId?: string;
  pedidoId?: string;
  monto: number;
}): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) {
    return { ok: false, error: "No autorizado. Solo los administradores pueden liquidar en caja." };
  }

  if (!params.ordenServicioId && !params.pedidoId) {
    return { ok: false, error: "Debe especificar una orden de servicio o un pedido." };
  }

  const supabase = createClient();

  if (params.pedidoId) {
    // Liquidar pedido
    const { error: pagoError } = await supabase.from("pagos").insert({
      pedido_id: params.pedidoId,
      metodo_pago: "caja",
      monto: params.monto,
      estado_pago: "pagado",
      registrado_por: admin.id,
    });
    if (pagoError) return { ok: false, error: pagoError.message };

    const { error: pedidoError } = await supabase
      .from("pedidos")
      .update({ estado_pedido: "pagado" })
      .eq("id", params.pedidoId);
    if (pedidoError) return { ok: false, error: pedidoError.message };
  } else {
    // Liquidar orden de servicio
    const { error: pagoError } = await supabase.from("pagos").insert({
      orden_servicio_id: params.ordenServicioId,
      metodo_pago: "caja",
      monto: params.monto,
      estado_pago: "pagado",
      registrado_por: admin.id,
    });
    if (pagoError) return { ok: false, error: pagoError.message };
  }

  revalidatePath("/admin/liquidaciones");
  revalidatePath("/admin/reportes");
  revalidatePath("/");
  return { ok: true, mensaje: "Pago registrado en caja con éxito." };
}
