import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata = {
  title: "Ingreso | Taller & Autopartes",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const next = searchParams.next?.startsWith("/")
    ? searchParams.next
    : "/panel/ordenes/nueva";

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-12 text-zinc-900">
      <div className="mx-auto max-w-sm space-y-6">
        <div className="space-y-2">
          <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
            ← Inicio
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">
            Acceso interno
          </h1>
          <p className="text-sm text-zinc-600">
            Solo recepción y administración.
          </p>
        </div>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
