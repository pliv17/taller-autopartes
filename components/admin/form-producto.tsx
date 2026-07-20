"use client";

import { useState, useTransition } from "react";
import {
  crearProducto,
  actualizarProducto,
  type ProductoInput,
  type CategoriaProducto,
  type TipoVehiculo,
} from "@/app/actions/admin-productos";

const CATEGORIAS: { value: CategoriaProducto; label: string }[] = [
  { value: "llantas", label: "Llantas" },
  { value: "focos", label: "Focos" },
  { value: "timones", label: "Timones" },
  { value: "aceite", label: "Aceite" },
  { value: "tubo_escape", label: "Tubo de Escape" },
];

const TIPOS: { value: TipoVehiculo; label: string }[] = [
  { value: "mototaxi", label: "Mototaxi" },
  { value: "moto_lineal", label: "Moto Lineal" },
  { value: "auto", label: "Auto" },
];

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

type Props = {
  inicial?: ProductoFormData;
  onClose: () => void;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <h2 className="text-base font-semibold text-zinc-100">
            {esEdicion ? "Editar producto" : "Nuevo producto"}
          </h2>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-300 transition-colors text-lg leading-none"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Nombre */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Nombre *
            </label>
            <input
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              required
              placeholder="Ej: Llanta 90/90-10"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Descripción
            </label>
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              rows={2}
              placeholder="Descripción breve del producto..."
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {/* Categoría + Tipo */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Categoría *
              </label>
              <select
                name="categoria"
                value={form.categoria}
                onChange={handleChange}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CATEGORIAS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Tipo de vehículo *
              </label>
              <select
                name="tipo_vehiculo"
                value={form.tipo_vehiculo}
                onChange={handleChange}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {TIPOS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Precio + Stock */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Precio (S/) *
              </label>
              <input
                name="precio"
                type="number"
                min="0"
                step="0.01"
                value={form.precio}
                onChange={handleChange}
                required
                placeholder="0.00"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Stock
              </label>
              <input
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Imagen URL */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              URL de imagen
            </label>
            <input
              name="imagen_url"
              value={form.imagen_url}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Activo (solo en edición) */}
          {esEdicion && (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="activo"
                name="activo"
                checked={form.activo}
                onChange={handleChange}
                className="h-4 w-4 rounded border-zinc-600 bg-zinc-800 text-indigo-500 focus:ring-indigo-500"
              />
              <label htmlFor="activo" className="text-sm text-zinc-300">
                Producto activo (visible en catálogo)
              </label>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-400 bg-red-900/20 border border-red-800 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          {ok && (
            <p className="text-sm text-green-400 bg-green-900/20 border border-green-800 rounded-lg px-3 py-2">
              ✓ Guardado correctamente
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending || ok}
              className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-sm font-semibold text-white transition-colors"
            >
              {isPending ? "Guardando…" : esEdicion ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
