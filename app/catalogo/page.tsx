import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CatalogoClient } from "@/components/catalogo/catalogo-client";
import type { Producto } from "@/lib/catalogo/types";

export const metadata = {
  title: "Catálogo | Taller & Autopartes",
  description: "Catálogo de repuestos con filtros por vehículo y categoría",
};

export default async function CatalogoPage() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("productos")
    .select(
      "id, nombre, descripcion, categoria, tipo_vehiculo, precio, stock, imagen_url"
    )
    .eq("activo", true)
    .order("nombre");

  if (error) {
    return (
      <main className="min-h-screen bg-zinc-50 px-4 py-10">
        <div className="mx-auto max-w-lg space-y-4">
          <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
            ← Inicio
          </Link>
          <div
            role="alert"
            className="border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <p className="font-medium">No se pudo cargar el catálogo</p>
            <p className="mt-1">{error.message}</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="border-b border-zinc-200 bg-white px-4 py-3">
        <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
          ← Inicio
        </Link>
      </div>
      <CatalogoClient productos={(data ?? []) as Producto[]} />
    </main>
  );
}
