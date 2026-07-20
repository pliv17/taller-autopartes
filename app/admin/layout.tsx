import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { requireStaff } from "@/lib/auth";

const navLinks = [
  { href: "/admin/productos", label: "Productos" },
  { href: "/admin/trabajadores", label: "Trabajadores" },
  { href: "/admin/reportes", label: "Reportes" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const perfil = await requireStaff(["admin"]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 w-56 border-r border-zinc-800 bg-zinc-900 flex flex-col">
        <div className="px-5 py-5 border-b border-zinc-800">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-1">
            Panel Admin
          </p>
          <p className="text-sm font-medium text-zinc-200 truncate">
            {perfil.nombre_completo}
          </p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-zinc-800">
          <Link
            href="/panel/ordenes/nueva"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-1"
          >
            ← Panel interno
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-zinc-500 hover:bg-red-900/30 hover:text-red-400 transition-colors"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <div className="pl-56">
        <main className="min-h-screen px-8 py-8">{children}</main>
      </div>
    </div>
  );
}
