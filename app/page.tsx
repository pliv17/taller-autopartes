import Link from "next/link";
import { BusquedaPlaca } from "@/components/seguimiento/busqueda-placa";

export const metadata = {
  title: "Taller & Autopartes — Seguimiento",
  description: "Consulta el estado de tu vehículo en tiempo real ingresando tu placa.",
};

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900 sm:py-12">
      <div className="mx-auto max-w-lg space-y-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Taller &amp; Autopartes
          </h1>
          <p className="text-sm text-zinc-600">
            Ingresa tu placa para ver el estado de tu vehículo en tiempo real.
          </p>
        </header>

        <BusquedaPlaca />

        <nav className="space-y-3 border-t border-zinc-200 pt-6">
          <Link
            href="/catalogo"
            className="flex items-center justify-center bg-zinc-900 px-4 py-4 text-sm font-medium text-white hover:bg-zinc-800 sm:py-3.5"
          >
            Ver catálogo de repuestos
          </Link>
          <Link
            href="/login"
            className="flex items-center justify-center border border-zinc-300 bg-white px-4 py-4 text-sm font-medium text-zinc-900 hover:bg-zinc-100 sm:py-3.5"
          >
            Acceso personal (recepción / mecánico)
          </Link>
        </nav>
      </div>
    </main>
  );
}
