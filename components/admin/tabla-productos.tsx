"use client";

import { useState, useTransition } from "react";
import {
  eliminarProducto,
  restaurarProducto,
} from "@/app/actions/admin-productos";
import { FormProducto, type ProductoFormData } from "./form-producto";

export type Producto = {
  id: string;
  nombre: string;
  descripcion: string | null;
  categoria: string;
  tipo_vehiculo: string;
  precio: number;
  stock: number;
  imagen_url: string | null;
  activo: boolean;
  created_at: string;
};

const CATEGORIA_LABELS: Record<string, string> = {
  llantas: "Llantas",
  focos: "Focos",
  timones: "Timones",
  aceite: "Aceite",
  tubo_escape: "Tubo Escape",
};

const TIPO_LABELS: Record<string, string> = {
  mototaxi: "Mototaxi",
  moto_lineal: "Moto Lineal",
  auto: "Auto",
};

type Props = {
  productos: Producto[];
};

export function TablaProductos({ productos }: Props) {
  const [modalEditar, setModalEditar] = useState<ProductoFormData | null>(null);
  const [modalNuevo, setModalNuevo] = useState(false);
  const [mensaje, setMensaje] = useState<{
    texto: string;
    tipo: "ok" | "err";
  } | null>(null);
  const [isPending, startTransition] = useTransition();
  const [filtro, setFiltro] = useState<"todos" | "activos" | "inactivos">(
    "todos"
  );

  function mostrarMensaje(texto: string, tipo: "ok" | "err") {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 3000);
  }

  function handleEliminar(id: string) {
    if (!confirm("¿Desactivar este producto del catálogo?")) return;
    startTransition(async () => {
      const result = await eliminarProducto(id);
      if (!result.ok) mostrarMensaje(result.error, "err");
      else mostrarMensaje("Producto desactivado.", "ok");
    });
  }

  function handleRestaurar(id: string) {
    startTransition(async () => {
      const result = await restaurarProducto(id);
      if (!result.ok) mostrarMensaje(result.error, "err");
      else mostrarMensaje("Producto activado.", "ok");
    });
  }

  const productosFiltrados = productos.filter((p) => {
    if (filtro === "activos") return p.activo;
    if (filtro === "inactivos") return !p.activo;
    return true;
  });

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-5 gap-4">
        <div className="flex gap-1 bg-zinc-800 rounded-lg p-1">
          {(["todos", "activos", "inactivos"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                filtro === f
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <button
          onClick={() => setModalNuevo(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          + Nuevo producto
        </button>
      </div>

      {/* Toast */}
      {mensaje && (
        <div
          className={`mb-4 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            mensaje.tipo === "ok"
              ? "bg-green-900/30 border border-green-700 text-green-400"
              : "bg-red-900/30 border border-red-700 text-red-400"
          }`}
        >
          {mensaje.texto}
        </div>
      )}

      {/* Tabla */}
      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Nombre
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Categoría
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Tipo
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Precio
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Stock
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Estado
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {productosFiltrados.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center text-sm text-zinc-500"
                >
                  No hay productos que mostrar.
                </td>
              </tr>
            )}
            {productosFiltrados.map((p) => (
              <tr
                key={p.id}
                className={`transition-colors hover:bg-zinc-800/40 ${
                  !p.activo ? "opacity-50" : ""
                }`}
              >
                <td className="px-4 py-3 font-medium text-zinc-100">
                  {p.nombre}
                  {p.descripcion && (
                    <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                      {p.descripcion}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-zinc-400">
                  {CATEGORIA_LABELS[p.categoria] ?? p.categoria}
                </td>
                <td className="px-4 py-3 text-zinc-400">
                  {TIPO_LABELS[p.tipo_vehiculo] ?? p.tipo_vehiculo}
                </td>
                <td className="px-4 py-3 text-right font-mono text-zinc-100">
                  S/ {Number(p.precio).toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={`font-mono ${
                      p.stock === 0 ? "text-red-400" : "text-zinc-100"
                    }`}
                  >
                    {p.stock}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      p.activo
                        ? "bg-green-900/40 text-green-400 border border-green-800"
                        : "bg-zinc-800 text-zinc-500 border border-zinc-700"
                    }`}
                  >
                    {p.activo ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() =>
                        setModalEditar({
                          id: p.id,
                          nombre: p.nombre,
                          descripcion: p.descripcion ?? "",
                          categoria: p.categoria as
                            | "llantas"
                            | "focos"
                            | "timones"
                            | "aceite"
                            | "tubo_escape",
                          tipo_vehiculo: p.tipo_vehiculo as
                            | "mototaxi"
                            | "moto_lineal"
                            | "auto",
                          precio: String(p.precio),
                          stock: String(p.stock),
                          imagen_url: p.imagen_url ?? "",
                          activo: p.activo,
                        })
                      }
                      className="px-3 py-1 rounded-lg text-xs font-medium text-indigo-400 hover:bg-indigo-900/30 hover:text-indigo-300 border border-indigo-800/40 transition-colors"
                    >
                      Editar
                    </button>
                    {p.activo ? (
                      <button
                        disabled={isPending}
                        onClick={() => handleEliminar(p.id)}
                        className="px-3 py-1 rounded-lg text-xs font-medium text-red-400 hover:bg-red-900/30 border border-red-800/40 transition-colors disabled:opacity-40"
                      >
                        Desactivar
                      </button>
                    ) : (
                      <button
                        disabled={isPending}
                        onClick={() => handleRestaurar(p.id)}
                        className="px-3 py-1 rounded-lg text-xs font-medium text-green-400 hover:bg-green-900/30 border border-green-800/40 transition-colors disabled:opacity-40"
                      >
                        Activar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal nuevo */}
      {modalNuevo && (
        <FormProducto onClose={() => setModalNuevo(false)} />
      )}

      {/* Modal editar */}
      {modalEditar && (
        <FormProducto
          inicial={modalEditar}
          onClose={() => setModalEditar(null)}
        />
      )}
    </div>
  );
}
