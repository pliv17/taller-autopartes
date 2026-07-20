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
      <div
        role="alert"
        className="border border-red-200 bg-red-50 p-4 text-sm text-red-800"
      >
        <p className="font-medium">Error al cargar productos</p>
        <p className="mt-1">{error.message}</p>
      </div>
    );
  }

  const total = data?.length ?? 0;
  const activos = data?.filter((p) => p.activo).length ?? 0;
  const sinStock = data?.filter((p) => p.stock === 0 && p.activo).length ?? 0;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Productos</h1>
        <p className="text-sm text-zinc-600">
          Gestiona el inventario de repuestos disponibles en el catálogo.
        </p>
      </header>

      {/* Stats */}
      <dl className="grid grid-cols-3 gap-px border border-zinc-200 bg-zinc-200">
        <div className="bg-white px-4 py-3">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Total
          </dt>
          <dd className="mt-1 text-2xl font-semibold text-zinc-900">{total}</dd>
        </div>
        <div className="bg-white px-4 py-3">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Activos
          </dt>
          <dd className="mt-1 text-2xl font-semibold text-emerald-700">
            {activos}
          </dd>
        </div>
        <div className="bg-white px-4 py-3">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Sin stock
          </dt>
          <dd className="mt-1 text-2xl font-semibold text-red-700">
            {sinStock}
          </dd>
        </div>
      </dl>

      <TablaProductos productos={(data ?? []) as Producto[]} />
    </div>
  );
}
