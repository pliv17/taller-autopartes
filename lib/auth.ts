import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type RolUsuario = "admin" | "recepcionista" | "mecanico";

export type PerfilUsuario = {
  id: string;
  nombre_completo: string;
  rol: RolUsuario;
  activo: boolean;
};

export async function getPerfilActual(): Promise<PerfilUsuario | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("usuarios")
    .select("id, nombre_completo, rol, activo")
    .eq("id", user.id)
    .single();

  if (error || !data || !data.activo) return null;

  return data as PerfilUsuario;
}

export async function requireStaff(
  roles: RolUsuario[] = ["admin", "recepcionista"]
): Promise<PerfilUsuario> {
  const perfil = await getPerfilActual();

  if (!perfil || !roles.includes(perfil.rol)) {
    redirect("/login?next=/panel/ordenes/nueva");
  }

  return perfil;
}

export async function requireMecanico(): Promise<PerfilUsuario> {
  const perfil = await getPerfilActual();

  if (!perfil || perfil.rol !== "mecanico") {
    redirect("/login?next=/mecanico");
  }

  return perfil;
}

export function homeForRole(rol: RolUsuario): string {
  if (rol === "mecanico") return "/mecanico";
  return "/panel/ordenes/nueva";
}
