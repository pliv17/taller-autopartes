"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { homeForRole, type RolUsuario } from "@/lib/auth";

export type AuthResult = { ok: true } | { ok: false; error: string };

export async function loginAction(
  _prev: AuthResult | null,
  formData: FormData
): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextRaw = String(formData.get("next") ?? "").trim();

  if (!email || !password) {
    return { ok: false, error: "Ingresa correo y contraseña." };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { ok: false, error: "Credenciales inválidas." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "No se pudo iniciar sesión." };
  }

  const { data: perfil } = await supabase
    .from("usuarios")
    .select("rol, activo")
    .eq("id", user.id)
    .single();

  if (!perfil?.activo) {
    await supabase.auth.signOut();
    return { ok: false, error: "Usuario inactivo." };
  }

  const rol = perfil.rol as RolUsuario;
  const rolesPermitidos: RolUsuario[] = [
    "admin",
    "recepcionista",
    "mecanico",
  ];

  if (!rolesPermitidos.includes(rol)) {
    await supabase.auth.signOut();
    return { ok: false, error: "Rol no autorizado." };
  }

  const defaultHome = homeForRole(rol);
  const next =
    nextRaw.startsWith("/") &&
    ((rol === "mecanico" && nextRaw.startsWith("/mecanico")) ||
      (rol !== "mecanico" && nextRaw.startsWith("/panel")))
      ? nextRaw
      : defaultHome;

  redirect(next);
}

export async function logoutAction() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
