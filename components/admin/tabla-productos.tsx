"use client";

import { useState, useTransition } from "react";
import {
  eliminarProducto,
  restaurarProducto,
} from "@/app/actions/admin-productos";
import { FormProducto, type ProductoFormData } from "./form-producto";
import {
  labelCategoria,
  labelTipoVehiculo,
  formatPrecio,
  type CategoriaProducto,
  type TipoVehiculo,
} from "@/lib/catalogo/types";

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

type Props = {
  productos: Producto[];
};

export function TablaProductos({ productos }: Props) {
  const [modalEditar, setModalEditar] = useState<ProductoFormData | null>(null);
  const [modalNuevo, setModalNuevo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [soloActivos, setSoloActivos] = useState(true);

  function mostrarOk(msg: string) {
    setOkMsg(msg);
    setTimeout(() => setOkMsg(null), 3000);
  }

  function handleEliminar(id: string) {
    if (!confirm("¿Desactivar este producto del catálogo?")) return;
    startTransition(async () => {
      const result = await eliminarProducto(id);
      if (!result.ok) setError(result.error);
      else mostrarOk("Producto desactivado.");
    });
  }

  function handleRestaurar(id: string) {
    startTransition(async () => {
      const result = await restaurarProducto(id);
      if (!result.ok) setError(result.error);
      else mostrarOk("Producto activado.");
    });
  }

  const filtrados = soloActivos ? productos.filter((p) => p.activo) : productos;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-zinc-600">
          <input
            type="checkbox"
            checked={soloActivos}
            onChange={(e) => setSoloActivos(e.target.checked)}
            className="h-4 w-4 border-zinc-300"
          />
          Solo activos
        </label>
        <button
          onClick={() => setModalNuevo(true)}
          className="bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          + Nuevo producto
        </button>
      </div>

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

      {/* Tabla */}
      <div className="overflow-x-auto border border-zinc-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                Nombre
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                Categoría
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                Tipo
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-zinc-500">
                Precio
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-zinc-500">
                Stock
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-zinc-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {filtrados.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-zinc-500"
                >
                  No hay productos que mostrar.
                </td>
              </tr>
            )}
            {filtrados.map((p) => (
              <tr
                key={p.id}
                className={`hover:bg-zinc-50 ${!p.activo ? "opacity-50" : ""}`}
              >
                <td className="px-4 py-3 font-medium text-zinc-900">
                  {p.nombre}
                  {!p.activo && (
                    <span className="ml-2 text-xs text-zinc-400">
                      (inactivo)
                    </span>
                  )}
                  {p.descripcion && (
                    <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                      {p.descripcion}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-zinc-600">
                  {labelCategoria(p.categoria)}
                </td>
                <td className="px-4 py-3 text-zinc-600">
                  {labelTipoVehiculo(p.tipo_vehiculo)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-zinc-900">
                  {formatPrecio(Number(p.precio))}
                </td>
                <td className="px-4 py-3 text-right font-mono">
                  <span className={p.stock === 0 ? "text-red-700" : "text-zinc-900"}>
                    {p.stock}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() =>
                        setModalEditar({
                          id: p.id,
                          nombre: p.nombre,
                          descripcion: p.descripcion ?? "",
                          categoria: p.categoria as CategoriaProducto,
                          tipo_vehiculo: p.tipo_vehiculo as TipoVehiculo,
                          precio: String(p.precio),
                          stock: String(p.stock),
                          imagen_url: p.imagen_url ?? "",
                          activo: p.activo,
                        })
                      }
                      className="text-sm text-zinc-600 hover:text-zinc-900 underline"
                    >
                      Editar
                    </button>
                    {p.activo ? (
                      <button
                        disabled={isPending}
                        onClick={() => handleEliminar(p.id)}
                        className="text-sm text-red-700 hover:text-red-900 underline disabled:opacity-40"
                      >
                        Desactivar
                      </button>
                    ) : (
                      <button
                        disabled={isPending}
                        onClick={() => handleRestaurar(p.id)}
                        className="text-sm text-emerald-700 hover:text-emerald-900 underline disabled:opacity-40"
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

      {/* Modales */}
      {modalNuevo && <FormProducto onClose={() => setModalNuevo(false)} />}
      {modalEditar && (
        <FormProducto
          inicial={modalEditar}
          onClose={() => setModalEditar(null)}
        />
      )}
    </div>
  );
}
