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
  admin: "Administrador",
  recepcionista: "Recepcionista",
  mecanico: "Mecánico",
};

const ROL_COLORS: Record<string, string> = {
  admin: "bg-purple-900/40 text-purple-300 border-purple-800",
  recepcionista: "bg-blue-900/40 text-blue-300 border-blue-800",
  mecanico: "bg-amber-900/40 text-amber-300 border-amber-800",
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
  const [mensaje, setMensaje] = useState<{
    texto: string;
    tipo: "ok" | "err";
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function mostrarMensaje(texto: string, tipo: "ok" | "err") {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 3000);
  }

  function handleToggle(id: string, activo: boolean) {
    startTransition(async () => {
      const result = await toggleActivoTrabajador(id, !activo);
      if (!result.ok) mostrarMensaje(result.error, "err");
      else mostrarMensaje(result.mensaje ?? "Actualizado.", "ok");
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
      if (!result.ok) mostrarMensaje(result.error, "err");
      else {
        mostrarMensaje("Trabajador actualizado.", "ok");
        setEditando(null);
      }
    });
  }

  const mecanicoCount = trabajadores.filter(
    (t) => t.rol === "mecanico" && t.activo
  ).length;
  const totalActivos = trabajadores.filter((t) => t.activo).length;

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            Total
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-100">
            {trabajadores.length}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            Activos
          </p>
          <p className="mt-1 text-2xl font-bold text-green-400">
            {totalActivos}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            Mecánicos activos
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-400">
            {mecanicoCount}
          </p>
        </div>
      </div>

      {/* Toast */}
      {mensaje && (
        <div
          className={`mb-4 px-4 py-2 rounded-lg text-sm font-medium ${
            mensaje.tipo === "ok"
              ? "bg-green-900/30 border border-green-700 text-green-400"
              : "bg-red-900/30 border border-red-700 text-red-400"
          }`}
        >
          {mensaje.texto}
        </div>
      )}

      <div className="text-xs text-zinc-500 mb-3">
        * Los usuarios se registran desde Supabase Auth. Aquí puedes editar sus
        datos de perfil y cambiar su rol.
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Nombre
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Rol
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Teléfono
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Estado
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Desde
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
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
            {trabajadores.map((t) => (
              <tr
                key={t.id}
                className={`transition-colors hover:bg-zinc-800/40 ${
                  !t.activo ? "opacity-50" : ""
                }`}
              >
                {editando?.id === t.id ? (
                  /* Fila en modo edición */
                  <>
                    <td className="px-4 py-2">
                      <input
                        value={editando.nombre_completo}
                        onChange={(e) =>
                          setEditando((prev) =>
                            prev
                              ? { ...prev, nombre_completo: e.target.value }
                              : prev
                          )
                        }
                        className="w-full rounded border border-zinc-600 bg-zinc-800 px-2 py-1 text-sm text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <select
                        value={editando.rol}
                        onChange={(e) =>
                          setEditando((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  rol: e.target.value as RolTrabajador,
                                }
                              : prev
                          )
                        }
                        className="rounded border border-zinc-600 bg-zinc-800 px-2 py-1 text-sm text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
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
                        className="w-full rounded border border-zinc-600 bg-zinc-800 px-2 py-1 text-sm text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="px-4 py-2 text-center">—</td>
                    <td className="px-4 py-2">—</td>
                    <td className="px-4 py-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          disabled={isPending}
                          onClick={handleGuardar}
                          className="px-3 py-1 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors disabled:opacity-40"
                        >
                          {isPending ? "…" : "Guardar"}
                        </button>
                        <button
                          onClick={() => setEditando(null)}
                          className="px-3 py-1 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                        >
                          Cancelar
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  /* Fila normal */
                  <>
                    <td className="px-4 py-3 font-medium text-zinc-100">
                      {t.nombre_completo}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                          ROL_COLORS[t.rol] ?? "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {ROL_LABELS[t.rol] ?? t.rol}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-400">
                      {t.telefono ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                          t.activo
                            ? "bg-green-900/40 text-green-400 border-green-800"
                            : "bg-zinc-800 text-zinc-500 border-zinc-700"
                        }`}
                      >
                        {t.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-500 text-xs">
                      {new Date(t.created_at).toLocaleDateString("es-PE", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() =>
                            setEditando({
                              id: t.id,
                              nombre_completo: t.nombre_completo,
                              telefono: t.telefono ?? "",
                              rol: t.rol as RolTrabajador,
                            })
                          }
                          className="px-3 py-1 rounded-lg text-xs font-medium text-indigo-400 hover:bg-indigo-900/30 border border-indigo-800/40 transition-colors"
                        >
                          Editar
                        </button>
                        <button
                          disabled={isPending}
                          onClick={() => handleToggle(t.id, t.activo)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors disabled:opacity-40 ${
                            t.activo
                              ? "text-red-400 hover:bg-red-900/30 border-red-800/40"
                              : "text-green-400 hover:bg-green-900/30 border-green-800/40"
                          }`}
                        >
                          {t.activo ? "Desactivar" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
