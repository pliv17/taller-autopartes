"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type PagoCulqiResult =
  | { ok: true; referencia: string }
  | { ok: false; error: string };

function generarReferenciaCulqi() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let randomStr = "";
  for (let i = 0; i < 16; i++) {
    randomStr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `ch_test_${randomStr}`;
}

export async function procesarPagoPedidoCulqi(
  pedidoId: string,
  monto: number
): Promise<PagoCulqiResult> {
  if (!pedidoId) return { ok: false, error: "ID de pedido inválido." };
  if (monto <= 0) return { ok: false, error: "El monto debe ser mayor que cero." };

  const supabase = createClient();
  const referencia = generarReferenciaCulqi();

  const { data, error } = await supabase.rpc("pagar_pedido_con_culqi", {
    p_pedido_id: pedidoId,
    p_monto: monto,
    p_referencia: referencia,
  });

  if (error) return { ok: false, error: error.message };

  const result = data as { ok: boolean; error?: string };
  if (!result.ok) {
    return { ok: false, error: result.error ?? "Error desconocido al procesar el pago del pedido." };
  }

  revalidatePath("/admin/liquidaciones");
  revalidatePath("/admin/reportes");
  revalidatePath("/catalogo");
  return { ok: true, referencia };
}

export async function procesarPagoOrdenCulqi(
  ordenId: string,
  monto: number
): Promise<PagoCulqiResult> {
  if (!ordenId) return { ok: false, error: "ID de orden inválido." };
  if (monto <= 0) return { ok: false, error: "El monto debe ser mayor que cero." };

  const supabase = createClient();
  const referencia = generarReferenciaCulqi();

  const { data, error } = await supabase.rpc("pagar_orden_con_culqi", {
    p_orden_id: ordenId,
    p_monto: monto,
    p_referencia: referencia,
  });

  if (error) return { ok: false, error: error.message };

  const result = data as { ok: boolean; error?: string };
  if (!result.ok) {
    return { ok: false, error: result.error ?? "Error desconocido al procesar el pago de la orden." };
  }

  revalidatePath("/admin/liquidaciones");
  revalidatePath("/admin/reportes");
  revalidatePath("/");
  return { ok: true, referencia };
}
