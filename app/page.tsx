import Link from "next/link";
import { BusquedaPlaca } from "@/components/seguimiento/busqueda-placa";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900">
      <div className="mx-auto max-w-lg space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Taller & Autopartes
          </h1>
          <p className="text-sm text-zinc-600">
            Ingresa tu placa para ver el estado de tu vehículo en tiempo real.
          </p>
        </header>

        <BusquedaPlaca />

        <nav className="space-y-3 border-t border-zinc-200 pt-6">
          <Link
            href="/catalogo"
            className="block bg-zinc-900 px-4 py-3.5 text-center text-sm font-medium text-white hover:bg-zinc-800"
          >
            Ver catálogo de repuestos
          </Link>
          <Link
            href="/login"
            className="block border border-zinc-300 bg-white px-4 py-3.5 text-center text-sm font-medium text-zinc-900 hover:bg-zinc-100"
          >
            Acceso personal (recepción / mecánico)
          </Link>
        </nav>
      </div>
    </main>
  );
}
