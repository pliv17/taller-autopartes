"use client";

import { useState, useTransition } from "react";
import {
  crearProducto,
  actualizarProducto,
  type ProductoInput,
} from "@/app/actions/admin-productos";
import {
  TIPOS_VEHICULO,
  CATEGORIAS,
  type TipoVehiculo,
  type CategoriaProducto,
} from "@/lib/catalogo/types";

export type ProductoFormData = {
  id?: string;
  nombre: string;
  descripcion: string;
  categoria: CategoriaProducto;
  tipo_vehiculo: TipoVehiculo;
  precio: string;
  stock: string;
  imagen_url: string;
  activo: boolean;
};

const EMPTY: ProductoFormData = {
  nombre: "",
  descripcion: "",
  categoria: "llantas",
  tipo_vehiculo: "auto",
  precio: "",
  stock: "0",
  imagen_url: "",
  activo: true,
};

type Props = {
  inicial?: ProductoFormData;
  onClose: () => void;
};

export function FormProducto({ inicial, onClose }: Props) {
  const [form, setForm] = useState<ProductoFormData>(inicial ?? EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [isPending, startTransition] = useTransition();

  const esEdicion = !!inicial?.id;

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
    setError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const precio = parseFloat(form.precio);
    const stock = parseInt(form.stock, 10);
    if (isNaN(precio) || precio < 0) {
      setError("El precio debe ser un número positivo.");
      return;
    }
    if (isNaN(stock) || stock < 0) {
      setError("El stock debe ser un número positivo.");
      return;
    }

    const input: ProductoInput = {
      nombre: form.nombre,
      descripcion: form.descripcion || undefined,
      categoria: form.categoria,
      tipo_vehiculo: form.tipo_vehiculo,
      precio,
      stock,
      imagen_url: form.imagen_url || undefined,
      activo: form.activo,
    };

    startTransition(async () => {
      const result = esEdicion
        ? await actualizarProducto(inicial!.id!, input)
        : await crearProducto(input);

      if (!result.ok) {
        setError(result.error);
      } else {
        setOk(true);
        setTimeout(onClose, 800);
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg overflow-y-auto bg-white shadow-xl"
        style={{ maxHeight: "90vh" }}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-zinc-900">
            {esEdicion ? "Editar producto" : "Nuevo producto"}
          </h2>
          <button
            onClick={onClose}
            className="text-sm text-zinc-500 hover:text-zinc-900"
          >
            Cerrar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          {/* Nombre */}
          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Nombre *
            </span>
            <input
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              required
              placeholder="Ej: Llanta 90/90-10"
              className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
            />
          </label>

          {/* Descripción */}
          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Descripción
            </span>
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              rows={2}
              className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900 resize-none"
            />
          </label>

          {/* Categoría + Tipo */}
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Categoría *
              </span>
              <select
                name="categoria"
                value={form.categoria}
                onChange={handleChange}
                className="w-full border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
              >
                {CATEGORIAS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Tipo vehículo *
              </span>
              <select
                name="tipo_vehiculo"
                value={form.tipo_vehiculo}
                onChange={handleChange}
                className="w-full border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
              >
                {TIPOS_VEHICULO.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Precio + Stock */}
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Precio (S/) *
              </span>
              <input
                name="precio"
                type="number"
                min="0"
                step="0.01"
                value={form.precio}
                onChange={handleChange}
                required
                placeholder="0.00"
                className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Stock
              </span>
              <input
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </label>
          </div>

          {/* Imagen URL */}
          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              URL de imagen
            </span>
            <input
              name="imagen_url"
              value={form.imagen_url}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
            />
          </label>

          {/* Activo (solo en edición) */}
          {esEdicion && (
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                id="activo"
                name="activo"
                checked={form.activo}
                onChange={handleChange}
                className="h-4 w-4 border-zinc-300"
              />
              <span className="text-sm text-zinc-700">
                Producto activo (visible en catálogo)
              </span>
            </label>
          )}

          {error && (
            <p
              role="alert"
              className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              {error}
            </p>
          )}

          {ok && (
            <p className="border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              Guardado correctamente.
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-zinc-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-zinc-600 hover:text-zinc-900"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending || ok}
              className="bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:bg-zinc-300"
            >
              {isPending ? "Guardando…" : esEdicion ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
