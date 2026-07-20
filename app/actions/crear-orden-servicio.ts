"use server";

import { createClient } from "@/lib/supabase/server";
import { getPerfilActual } from "@/lib/auth";
import type { TipoVehiculo } from "@/lib/catalogo/types";

export type CrearOrdenInput = {
  clienteNombre: string;
  clienteDni?: string;
  clienteCelular?: string;
  clienteDireccion?: string;
  placa: string;
  marca: string;
  modelo: string;
  tipoVehiculo: TipoVehiculo;
  mecanicoId: string;
  observaciones?: string;
};

export type CrearOrdenResult =
  | {
      ok: true;
      ordenId: string;
      placa: string;
      mecanicoNombre: string;
    }
  | { ok: false; error: string };

const TIPOS: TipoVehiculo[] = ["mototaxi", "moto_lineal", "auto"];

function normalizarPlaca(placa: string) {
  return placa.trim().toUpperCase().replace(/\s+/g, "");
}

export async function crearOrdenServicio(
  input: CrearOrdenInput
): Promise<CrearOrdenResult> {
  const perfil = await getPerfilActual();
  if (!perfil || (perfil.rol !== "admin" && perfil.rol !== "recepcionista")) {
    return { ok: false, error: "No autorizado." };
  }

  const clienteNombre = input.clienteNombre?.trim();
  const marca = input.marca?.trim();
  const modelo = input.modelo?.trim();
  const placa = normalizarPlaca(input.placa ?? "");
  const mecanicoId = input.mecanicoId?.trim();

  if (!clienteNombre) {
    return { ok: false, error: "El nombre del cliente es obligatorio." };
  }
  if (!placa) {
    return { ok: false, error: "La placa es obligatoria." };
  }
  if (!marca || !modelo) {
    return { ok: false, error: "Marca y modelo son obligatorios." };
  }
  if (!TIPOS.includes(input.tipoVehiculo)) {
    return { ok: false, error: "Tipo de vehículo inválido." };
  }
  if (!mecanicoId) {
    return {
      ok: false,
      error: "Debes asignar un mecánico antes de guardar la orden.",
    };
  }

  const supabase = createClient();

  const { data: mecanico, error: mecanicoError } = await supabase
    .from("usuarios")
    .select("id, nombre_completo, rol, activo")
    .eq("id", mecanicoId)
    .maybeSingle();

  // Admin puede ver el mecánico; recepcionista necesita la policy RF-02.
  // Validación estricta: si no lo vemos o no es mecánico activo, rechazar.
  if (mecanicoError) {
    return { ok: false, error: "No se pudo validar el mecánico." };
  }

  if (!mecanico || mecanico.rol !== "mecanico" || !mecanico.activo) {
    // Fallback: verificar vía orden insert FK — pero mejor mensaje claro
    return {
      ok: false,
      error:
        "Mecánico inválido o no visible. Si eres recepcionista, aplica la migración staff_select_mecanicos en Supabase.",
    };
  }

  // Reutilizar vehículo si la placa ya existe
  const { data: vehiculoExistente } = await supabase
    .from("vehiculos")
    .select("id, cliente_id, placa")
    .eq("placa", placa)
    .maybeSingle();

  let vehiculoId: string;
  let clienteId: string;

  if (vehiculoExistente) {
    vehiculoId = vehiculoExistente.id;

    if (vehiculoExistente.cliente_id) {
      clienteId = vehiculoExistente.cliente_id;
      await supabase
        .from("clientes")
        .update({
          nombre_completo: clienteNombre,
          dni: input.clienteDni?.trim() || null,
          celular: input.clienteCelular?.trim() || null,
          direccion: input.clienteDireccion?.trim() || null,
        })
        .eq("id", clienteId);
    } else {
      const { data: clienteNuevo, error: clienteError } = await supabase
        .from("clientes")
        .insert({
          nombre_completo: clienteNombre,
          dni: input.clienteDni?.trim() || null,
          celular: input.clienteCelular?.trim() || null,
          direccion: input.clienteDireccion?.trim() || null,
        })
        .select("id")
        .single();

      if (clienteError || !clienteNuevo) {
        return {
          ok: false,
          error: clienteError?.message ?? "No se pudo registrar el cliente.",
        };
      }
      clienteId = clienteNuevo.id;
    }

    const { error: updateVehiculoError } = await supabase
      .from("vehiculos")
      .update({
        cliente_id: clienteId,
        marca,
        modelo,
        tipo_vehiculo: input.tipoVehiculo,
      })
      .eq("id", vehiculoId);

    if (updateVehiculoError) {
      return { ok: false, error: updateVehiculoError.message };
    }
  } else {
    const { data: clienteNuevo, error: clienteError } = await supabase
      .from("clientes")
      .insert({
        nombre_completo: clienteNombre,
        dni: input.clienteDni?.trim() || null,
        celular: input.clienteCelular?.trim() || null,
        direccion: input.clienteDireccion?.trim() || null,
      })
      .select("id")
      .single();

    if (clienteError || !clienteNuevo) {
      return {
        ok: false,
        error: clienteError?.message ?? "No se pudo registrar el cliente.",
      };
    }
    clienteId = clienteNuevo.id;

    const { data: vehiculoNuevo, error: vehiculoError } = await supabase
      .from("vehiculos")
      .insert({
        cliente_id: clienteId,
        placa,
        marca,
        modelo,
        tipo_vehiculo: input.tipoVehiculo,
      })
      .select("id, placa")
      .single();

    if (vehiculoError || !vehiculoNuevo) {
      return {
        ok: false,
        error: vehiculoError?.message ?? "No se pudo registrar el vehículo.",
      };
    }
    vehiculoId = vehiculoNuevo.id;
  }

  const { data: orden, error: ordenError } = await supabase
    .from("ordenes_servicio")
    .insert({
      vehiculo_id: vehiculoId,
      mecanico_id: mecanicoId,
      estado: "recibido",
      observaciones: input.observaciones?.trim() || null,
    })
    .select("id")
    .single();

  if (ordenError || !orden) {
    return {
      ok: false,
      error: ordenError?.message ?? "No se pudo crear la orden de servicio.",
    };
  }

  // Confirmar placa guardada (trigger normaliza a mayúsculas)
  const { data: vehiculoFinal } = await supabase
    .from("vehiculos")
    .select("placa")
    .eq("id", vehiculoId)
    .single();

  return {
    ok: true,
    ordenId: orden.id,
    placa: vehiculoFinal?.placa ?? placa,
    mecanicoNombre: mecanico.nombre_completo,
  };
}
