import { createClient } from "@/lib/supabase/server";
import {
  OrdenServicioForm,
  type MecanicoOption,
} from "@/components/ordenes/orden-servicio-form";

export const metadata = {
  title: "Nueva orden | Panel",
};

export default async function NuevaOrdenPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("usuarios")
    .select("id, nombre_completo")
    .eq("rol", "mecanico")
    .eq("activo", true)
    .order("nombre_completo");

  const mecanicos = (data ?? []) as MecanicoOption[];

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Nueva orden de servicio
        </h1>
        <p className="text-sm text-zinc-600">
          Registra cliente, vehículo y asigna un mecánico (obligatorio).
        </p>
      </header>
      <OrdenServicioForm
        mecanicos={mecanicos}
        policyHint={mecanicos.length === 0}
      />
    </div>
  );
}
