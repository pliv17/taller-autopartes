-- Ejecutar en Supabase Dashboard > SQL Editor si la recepción no ve mecánicos.
create policy usuarios_staff_select_mecanicos on public.usuarios
    for select using (
        public.usuario_rol() in ('admin', 'recepcionista')
        and rol = 'mecanico'
        and activo = true
    );
