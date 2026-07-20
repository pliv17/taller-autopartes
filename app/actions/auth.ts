"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthResult = { ok: true } | { ok: false; error: string };

export async function loginAction(
  _prev: AuthResult | null,
  formData: FormData
): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/panel/ordenes/nueva");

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

  if (perfil.rol !== "admin" && perfil.rol !== "recepcionista") {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: "Solo recepción o administración pueden acceder al panel.",
    };
  }

  redirect(next.startsWith("/") ? next : "/panel/ordenes/nueva");
}

export async function logoutAction() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
