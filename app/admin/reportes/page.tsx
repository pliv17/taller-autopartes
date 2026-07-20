import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth";
import type { DatoIngreso } from "@/components/admin/grafico-ingresos";
import { ReportesClient } from "@/components/admin/reportes-client";

export const metadata = {
  title: "Reportes | Admin",
};

// Fallback: query directa agregando en JS si la RPC no existe
async function fetchIngresosDirecto(
  supabase: ReturnType<typeof createClient>,
  desde: string
): Promise<{ created_at: string; monto: number }[]> {
  const { data, error } = await supabase
    .from("pagos")
    .select("created_at, monto")
    .eq("estado_pago", "pagado")
    .gte("created_at", desde)
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data as { created_at: string; monto: number }[];
}

function agrupar(
  pagos: { created_at: string; monto: number }[],
  trunc: "day" | "week" | "month"
): DatoIngreso[] {
  const mapa = new Map<string, { monto: number; cantidad: number }>();
  for (const p of pagos) {
    const d = new Date(p.created_at);
    let key: string;
    if (trunc === "day") {
      key = d.toISOString().slice(0, 10);
    } else if (trunc === "week") {
      // Lunes de la semana
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const lunes = new Date(d.setDate(diff));
      key = lunes.toISOString().slice(0, 10);
    } else {
      key = d.toISOString().slice(0, 7) + "-01";
    }
    const prev = mapa.get(key) ?? { monto: 0, cantidad: 0 };
    mapa.set(key, { monto: prev.monto + Number(p.monto), cantidad: prev.cantidad + 1 });
  }
  return Array.from(mapa.entries())
    .map(([fecha, v]) => ({ fecha, ...v }))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

function hace(dias: number) {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  return d.toISOString();
}

export default async function AdminReportesPage() {
  await requireStaff(["admin"]);
  const supabase = createClient();

  // Cargar los 3 períodos en paralelo
  const [pagosHoy, pagosSemana, pagosMes] = await Promise.all([
    fetchIngresosDirecto(supabase, hace(30)),  // últimos 30 días (vista día)
    fetchIngresosDirecto(supabase, hace(84)),  // últimas 12 semanas
    fetchIngresosDirecto(supabase, hace(365)), // último año (vista mes)
  ]);

  const por_dia = agrupar(pagosHoy, "day").slice(-30);
  const por_semana = agrupar(pagosSemana, "week").slice(-12);
  const por_mes = agrupar(pagosMes, "month").slice(-12);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Reportes de ingresos
        </h1>
        <p className="text-sm text-zinc-600">
          Ingresos de pagos confirmados (Culqi y caja). Selecciona el período.
        </p>
      </header>

      <ReportesClient
        porDia={por_dia}
        porSemana={por_semana}
        porMes={por_mes}
      />
    </div>
  );
}
