import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth";
import { TablaProductos, type Producto } from "@/components/admin/tabla-productos";

export const metadata = {
  title: "Productos | Admin",
};

export default async function AdminProductosPage() {
  await requireStaff(["admin"]);
  const supabase = createClient();

  const { data, error } = await supabase
    .from("productos")
    .select(
      "id, nombre, descripcion, categoria, tipo_vehiculo, precio, stock, imagen_url, activo, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="rounded-xl border border-red-800 bg-red-900/20 p-4 text-sm text-red-400">
        <p className="font-medium">Error al cargar productos</p>
        <p className="mt-1">{error.message}</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-100">
          Catálogo de Productos
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Gestiona el inventario de repuestos disponibles en el catálogo.
        </p>
      </div>

      {/* Stats rápidas */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            Total
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-100">
            {data?.length ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            Activos
          </p>
          <p className="mt-1 text-2xl font-bold text-green-400">
            {data?.filter((p) => p.activo).length ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            Sin stock
          </p>
          <p className="mt-1 text-2xl font-bold text-red-400">
            {data?.filter((p) => p.stock === 0 && p.activo).length ?? 0}
          </p>
        </div>
      </div>

      {/* Tabla */}
      <TablaProductos productos={(data ?? []) as Producto[]} />
    </div>
  );
}
