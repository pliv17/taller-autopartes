import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { requireStaff } from "@/lib/auth";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const perfil = await requireStaff(["admin", "recepcionista"]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <Link href="/panel/ordenes/nueva" className="text-sm font-semibold">
              Panel interno
            </Link>
            <p className="truncate text-xs text-zinc-500">
              {perfil.nombre_completo} · {perfil.rol}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {perfil.rol === "admin" && (
              <Link
                href="/admin"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
              >
                Panel Admin →
              </Link>
            )}
            <form action={logoutAction}>
              <button
                type="submit"
                className="text-sm text-zinc-600 hover:text-zinc-900"
              >
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-2xl px-4 py-6">{children}</div>
    </div>
  );
}
