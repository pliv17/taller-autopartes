import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth";
import {
  TablaTrabajadores,
  type Trabajador,
} from "@/components/admin/tabla-trabajadores";

export const metadata = {
  title: "Trabajadores | Admin",
};

export default async function AdminTrabajadoresPage() {
  await requireStaff(["admin"]);
  const supabase = createClient();

  const { data, error } = await supabase
    .from("usuarios")
    .select("id, nombre_completo, rol, telefono, activo, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div
        role="alert"
        className="border border-red-200 bg-red-50 p-4 text-sm text-red-800"
      >
        <p className="font-medium">Error al cargar trabajadores</p>
        <p className="mt-1">{error.message}</p>
      </div>
    );
  }

  const total = data?.length ?? 0;
  const activos = data?.filter((t) => t.activo).length ?? 0;
  const mecanicos = data?.filter((t) => t.rol === "mecanico" && t.activo).length ?? 0;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Trabajadores</h1>
        <p className="text-sm text-zinc-600">
          Gestiona los perfiles, roles y estado activo del equipo.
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
            Mecánicos
          </dt>
          <dd className="mt-1 text-2xl font-semibold text-zinc-900">
            {mecanicos}
          </dd>
        </div>
      </dl>

      <TablaTrabajadores trabajadores={(data ?? []) as Trabajador[]} />
    </div>
  );
}
