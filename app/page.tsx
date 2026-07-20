import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-12 text-zinc-900">
      <div className="mx-auto max-w-lg space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Taller & Autopartes
          </h1>
          <p className="text-sm text-zinc-600">
            Repuestos y servicio vehicular. Consulta tu placa o arma un pedido
            desde el catálogo.
          </p>
        </header>

        <nav className="space-y-3">
          <Link
            href="/catalogo"
            className="block bg-zinc-900 px-4 py-3.5 text-center text-sm font-medium text-white hover:bg-zinc-800"
          >
            Ver catálogo de repuestos
          </Link>
          <p className="text-center text-xs text-zinc-500">
            Seguimiento por placa — próximamente
          </p>
        </nav>
      </div>
    </main>
  );
}
