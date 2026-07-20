"use client";

import { useState, useTransition } from "react";
import {
  actualizarTrabajador,
  toggleActivoTrabajador,
  type RolTrabajador,
} from "@/app/actions/admin-trabajadores";

export type Trabajador = {
  id: string;
  nombre_completo: string;
  rol: string;
  telefono: string | null;
  activo: boolean;
  created_at: string;
};

const ROL_LABELS: Record<string, string> = {
  admin: "Admin",
  recepcionista: "Recepcionista",
  mecanico: "Mecánico",
};

type EditState = {
  id: string;
  nombre_completo: string;
  telefono: string;
  rol: RolTrabajador;
};

type Props = {
  trabajadores: Trabajador[];
};

export function TablaTrabajadores({ trabajadores }: Props) {
  const [editando, setEditando] = useState<EditState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function mostrarOk(msg: string) {
    setOkMsg(msg);
    setTimeout(() => setOkMsg(null), 3000);
  }

  function handleToggle(id: string, activo: boolean) {
    startTransition(async () => {
      const result = await toggleActivoTrabajador(id, !activo);
      if (!result.ok) setError(result.error);
      else mostrarOk(result.mensaje ?? "Actualizado.");
    });
  }

  function handleGuardar() {
    if (!editando) return;
    startTransition(async () => {
      const result = await actualizarTrabajador(editando.id, {
        nombre_completo: editando.nombre_completo,
        telefono: editando.telefono,
        rol: editando.rol,
      });
      if (!result.ok) setError(result.error);
      else {
        mostrarOk("Trabajador actualizado.");
        setEditando(null);
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Mensajes */}
      {error && (
        <p
          role="alert"
          className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {okMsg && (
        <p className="border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {okMsg}
        </p>
      )}

      <p className="text-xs text-zinc-500">
        Los usuarios se registran en Supabase Auth. Aquí puedes editar su
        perfil, rol y estado.
      </p>

      <div className="overflow-x-auto border border-zinc-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                Nombre
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                Rol
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                Teléfono
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                Estado
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                Desde
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-zinc-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {trabajadores.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-zinc-500"
                >
                  No hay trabajadores registrados.
                </td>
              </tr>
            )}
            {trabajadores.map((t) =>
              editando?.id === t.id ? (
                /* Fila en modo edición */
                <tr key={t.id} className="bg-zinc-50">
                  <td className="px-4 py-2">
                    <input
                      value={editando.nombre_completo}
                      onChange={(e) =>
                        setEditando((prev) =>
                          prev ? { ...prev, nombre_completo: e.target.value } : prev
                        )
                      }
                      className="w-full border border-zinc-300 px-2 py-1.5 text-sm outline-none focus:border-zinc-900"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <select
                      value={editando.rol}
                      onChange={(e) =>
                        setEditando((prev) =>
                          prev
                            ? { ...prev, rol: e.target.value as RolTrabajador }
                            : prev
                        )
                      }
                      className="border border-zinc-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-zinc-900"
                    >
                      <option value="mecanico">Mecánico</option>
                      <option value="recepcionista">Recepcionista</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-2">
                    <input
                      value={editando.telefono}
                      onChange={(e) =>
                        setEditando((prev) =>
                          prev ? { ...prev, telefono: e.target.value } : prev
                        )
                      }
                      placeholder="Sin teléfono"
                      className="w-full border border-zinc-300 px-2 py-1.5 text-sm outline-none focus:border-zinc-900"
                    />
                  </td>
                  <td className="px-4 py-2 text-zinc-400">—</td>
                  <td className="px-4 py-2 text-zinc-400">—</td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        disabled={isPending}
                        onClick={handleGuardar}
                        className="bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:bg-zinc-300"
                      >
                        {isPending ? "…" : "Guardar"}
                      </button>
                      <button
                        onClick={() => setEditando(null)}
                        className="text-sm text-zinc-500 hover:text-zinc-900"
                      >
                        Cancelar
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                /* Fila normal */
                <tr
                  key={t.id}
                  className={`hover:bg-zinc-50 ${!t.activo ? "opacity-50" : ""}`}
                >
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {t.nombre_completo}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">
                    {ROL_LABELS[t.rol] ?? t.rol}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">
                    {t.telefono ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        t.activo ? "text-emerald-700" : "text-zinc-400"
                      }
                    >
                      {t.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500">
                    {new Date(t.created_at).toLocaleDateString("es-PE", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={() =>
                          setEditando({
                            id: t.id,
                            nombre_completo: t.nombre_completo,
                            telefono: t.telefono ?? "",
                            rol: t.rol as RolTrabajador,
                          })
                        }
                        className="text-sm text-zinc-600 hover:text-zinc-900 underline"
                      >
                        Editar
                      </button>
                      <button
                        disabled={isPending}
                        onClick={() => handleToggle(t.id, t.activo)}
                        className={`text-sm underline disabled:opacity-40 ${
                          t.activo
                            ? "text-red-700 hover:text-red-900"
                            : "text-emerald-700 hover:text-emerald-900"
                        }`}
                      >
                        {t.activo ? "Desactivar" : "Activar"}
                      </button>
                    </div>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
