"use server";

import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";
import type { TipoEntrega } from "@/lib/catalogo/types";

export type PedidoItemInput = {
  productoId: string;
  cantidad: number;
};

export type CrearPedidoInput = {
  tipoEntrega: TipoEntrega;
  direccionDelivery?: string;
  items: PedidoItemInput[];
};

export type CrearPedidoResult =
  | { ok: true; pedidoId: string; codigoPedido: string; total: number }
  | { ok: false; error: string };

function generarCodigoPedido() {
  const n = Math.floor(Math.random() * 1_000_000);
  return `PED-${String(n).padStart(6, "0")}`;
}

export async function crearPedido(
  input: CrearPedidoInput
): Promise<CrearPedidoResult> {
  if (!input.items?.length) {
    return { ok: false, error: "El pedido debe incluir al menos un producto." };
  }

  if (input.tipoEntrega !== "local" && input.tipoEntrega !== "delivery") {
    return { ok: false, error: "Tipo de entrega inválido." };
  }

  if (
    input.tipoEntrega === "delivery" &&
    !input.direccionDelivery?.trim()
  ) {
    return {
      ok: false,
      error: "Indica la dirección de delivery.",
    };
  }

  for (const item of input.items) {
    if (!item.productoId || !Number.isInteger(item.cantidad) || item.cantidad < 1) {
      return { ok: false, error: "Cantidades inválidas en el carrito." };
    }
  }

  const supabase = createClient();
  const productoIds = Array.from(
    new Set(input.items.map((i) => i.productoId))
  );

  const { data: productos, error: productosError } = await supabase
    .from("productos")
    .select("id, precio, stock, activo, nombre")
    .in("id", productoIds)
    .eq("activo", true);

  if (productosError) {
    return { ok: false, error: "No se pudieron validar los productos." };
  }

  if (!productos || productos.length !== productoIds.length) {
    return {
      ok: false,
      error: "Uno o más productos ya no están disponibles.",
    };
  }

  const precioById = new Map(
    productos.map((p) => [p.id, Number(p.precio)] as const)
  );
  const stockById = new Map(
    productos.map((p) => [p.id, Number(p.stock)] as const)
  );

  for (const item of input.items) {
    const stock = stockById.get(item.productoId) ?? 0;
    if (item.cantidad > stock) {
      const nombre =
        productos.find((p) => p.id === item.productoId)?.nombre ?? "Producto";
      return {
        ok: false,
        error: `Stock insuficiente para "${nombre}" (disponible: ${stock}).`,
      };
    }
  }

  const total = input.items.reduce((sum, item) => {
    const precio = precioById.get(item.productoId) ?? 0;
    return sum + precio * item.cantidad;
  }, 0);

  const pedidoId = randomUUID();
  let codigoPedido = generarCodigoPedido();
  let insertError: string | null = null;

  for (let attempt = 0; attempt < 5; attempt++) {
    const { error } = await supabase.from("pedidos").insert({
      id: pedidoId,
      codigo_pedido: codigoPedido,
      tipo_entrega: input.tipoEntrega,
      direccion_delivery:
        input.tipoEntrega === "delivery"
          ? input.direccionDelivery!.trim()
          : null,
      estado_pedido: "pendiente",
      total,
    });

    if (!error) {
      insertError = null;
      break;
    }

    if (error.code === "23505") {
      codigoPedido = generarCodigoPedido();
      insertError = error.message;
      continue;
    }

    return { ok: false, error: error.message };
  }

  if (insertError) {
    return {
      ok: false,
      error: "No se pudo generar un código de pedido único. Intenta de nuevo.",
    };
  }

  const { error: itemsError } = await supabase.from("pedido_items").insert(
    input.items.map((item) => ({
      pedido_id: pedidoId,
      producto_id: item.productoId,
      cantidad: item.cantidad,
      precio_unitario: precioById.get(item.productoId)!,
    }))
  );

  if (itemsError) {
    return {
      ok: false,
      error: `Pedido creado parcialmente. Contacta al taller con ID interno. Detalle: ${itemsError.message}`,
    };
  }

  return { ok: true, pedidoId, codigoPedido, total };
}
