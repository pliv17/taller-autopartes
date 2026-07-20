import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { requireStaff } from "@/lib/auth";

const NAV_LINKS = [
  { href: "/admin/productos", label: "Productos" },
  { href: "/admin/trabajadores", label: "Trabajadores" },
  { href: "/admin/reportes", label: "Reportes" },
  { href: "/admin/liquidaciones", label: "Liquidaciones" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const perfil = await requireStaff(["admin"]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold">Panel administrador</p>
            <p className="truncate text-xs text-zinc-500">
              {perfil.nombre_completo} · admin
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/panel/ordenes/nueva"
              className="text-sm text-zinc-500 hover:text-zinc-900"
            >
              Panel interno
            </Link>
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

      <div className="mx-auto max-w-4xl px-4 py-6">
        {/* Navegación secundaria */}
        <nav className="mb-6 flex gap-1 border-b border-zinc-200">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-4 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {children}
      </div>
    </div>
  );
}
