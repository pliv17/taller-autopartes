"use client";

import { useState, useTransition, type FormEvent } from "react";
import { crearOrdenServicio } from "@/app/actions/crear-orden-servicio";
import { TIPOS_VEHICULO, type TipoVehiculo } from "@/lib/catalogo/types";

export type MecanicoOption = {
  id: string;
  nombre_completo: string;
};

type Props = {
  mecanicos: MecanicoOption[];
  policyHint?: boolean;
};

export function OrdenServicioForm({ mecanicos, policyHint }: Props) {
  const [tipoVehiculo, setTipoVehiculo] = useState<TipoVehiculo>("mototaxi");
  const [mecanicoId, setMecanicoId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    placa: string;
    mecanicoNombre: string;
    ordenId: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const form = e.currentTarget;
    const data = new FormData(form);

    if (!mecanicoId) {
      setError("Debes asignar un mecánico antes de guardar la orden.");
      return;
    }

    startTransition(async () => {
      const result = await crearOrdenServicio({
        clienteNombre: String(data.get("clienteNombre") ?? ""),
        clienteDni: String(data.get("clienteDni") ?? ""),
        clienteCelular: String(data.get("clienteCelular") ?? ""),
        clienteDireccion: String(data.get("clienteDireccion") ?? ""),
        placa: String(data.get("placa") ?? ""),
        marca: String(data.get("marca") ?? ""),
        modelo: String(data.get("modelo") ?? ""),
        tipoVehiculo,
        mecanicoId,
        observaciones: String(data.get("observaciones") ?? ""),
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setSuccess({
        placa: result.placa,
        mecanicoNombre: result.mecanicoNombre,
        ordenId: result.ordenId,
      });
      form.reset();
      setMecanicoId("");
      setTipoVehiculo("mototaxi");
    });
  }

  if (success) {
    return (
      <div className="space-y-4 border border-emerald-200 bg-emerald-50 p-4">
        <p className="text-sm font-medium uppercase tracking-wide text-emerald-800">
          Orden registrada
        </p>
        <dl className="space-y-2 text-sm text-zinc-800">
          <div>
            <dt className="text-zinc-500">Placa</dt>
            <dd className="font-mono text-lg font-semibold">{success.placa}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">Mecánico</dt>
            <dd>{success.mecanicoNombre}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">ID orden</dt>
            <dd className="font-mono text-xs">{success.ordenId}</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={() => setSuccess(null)}
          className="w-full bg-zinc-900 px-4 py-3 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Registrar otra orden
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {policyHint ? (
        <div
          role="alert"
          className="border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
        >
          No hay mecánicos visibles. Ejecuta en el SQL Editor de Supabase el
          archivo{" "}
          <code className="rounded bg-amber-100 px-1">
            supabase/migrations/20260720045602_staff_select_mecanicos.sql
          </code>{" "}
          (o inicia sesión como admin).
        </div>
      ) : null}

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-zinc-900">Cliente</legend>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Nombre completo *
          </span>
          <input
            name="clienteNombre"
            required
            className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              DNI
            </span>
            <input
              name="clienteDni"
              className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Celular
            </span>
            <input
              name="clienteCelular"
              className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
            />
          </label>
        </div>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Dirección
          </span>
          <input
            name="clienteDireccion"
            className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
          />
        </label>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-zinc-900">Vehículo</legend>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Placa *
          </span>
          <input
            name="placa"
            required
            placeholder="ABC-123"
            className="w-full border border-zinc-300 px-3 py-2.5 font-mono text-sm uppercase outline-none focus:border-zinc-900"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Marca *
            </span>
            <input
              name="marca"
              required
              className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Modelo *
            </span>
            <input
              name="modelo"
              required
              className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
            />
          </label>
        </div>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Tipo de vehículo *
          </span>
          <select
            value={tipoVehiculo}
            onChange={(e) => setTipoVehiculo(e.target.value as TipoVehiculo)}
            className="w-full border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
          >
            {TIPOS_VEHICULO.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-zinc-900">
          Asignación
        </legend>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Mecánico *
          </span>
          <select
            required
            value={mecanicoId}
            onChange={(e) => setMecanicoId(e.target.value)}
            className="w-full border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
          >
            <option value="">Selecciona un mecánico…</option>
            {mecanicos.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombre_completo}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Observaciones
          </span>
          <textarea
            name="observaciones"
            rows={3}
            className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
          />
        </label>
      </fieldset>

      {error ? (
        <p
          role="alert"
          className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending || mecanicos.length === 0}
        className="w-full bg-zinc-900 px-4 py-3 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
      >
        {isPending ? "Guardando…" : "Registrar orden de servicio"}
      </button>
    </form>
  );
}
