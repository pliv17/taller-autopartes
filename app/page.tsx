import { createClient } from "@/lib/supabase/server";

type Producto = {
  id: string;
  nombre: string;
  categoria: string;
  tipo_vehiculo: string;
  precio: number;
  stock: number;
};

export default async function Home() {
  const supabase = createClient();
  const { data: productos, error } = await supabase
    .from("productos")
    .select("id, nombre, categoria, tipo_vehiculo, precio, stock")
    .eq("activo", true)
    .order("nombre")
    .limit(10);

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Taller & Autopartes
          </h1>
          <p className="text-sm text-zinc-600">
            Hito 1 — smoke check de conexión con Supabase (
            <code className="rounded bg-zinc-200 px-1">productos</code>).
          </p>
        </header>

        {error ? (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <p className="font-medium">No se pudo conectar a Supabase</p>
            <p className="mt-1">{error.message}</p>
          </div>
        ) : (
          <section className="space-y-3">
            <p className="text-sm text-zinc-600">
              Conexión OK — {(productos as Producto[] | null)?.length ?? 0}{" "}
              producto(s) activos.
            </p>
            <ul className="divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white">
              {(productos as Producto[] | null)?.map((p) => (
                <li
                  key={p.id}
                  className="flex items-baseline justify-between gap-4 px-4 py-3 text-sm"
                >
                  <span>
                    <span className="font-medium">{p.nombre}</span>
                    <span className="ml-2 text-zinc-500">
                      {p.categoria} · {p.tipo_vehiculo}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums text-zinc-700">
                    S/ {Number(p.precio).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
