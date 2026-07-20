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
      <div className="rounded-xl border border-red-800 bg-red-900/20 p-4 text-sm text-red-400">
        <p className="font-medium">Error al cargar trabajadores</p>
        <p className="mt-1">{error.message}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-100">Trabajadores</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Gestiona los perfiles, roles y estado activo de los miembros del
          equipo.
        </p>
      </div>

      <TablaTrabajadores trabajadores={(data ?? []) as Trabajador[]} />
    </div>
  );
}
