-- Permite a recepcionista/admin listar mecánicos activos (dropdown RF-02).
-- CONTEXT llama "trabajadores" a usuarios con rol mecanico.
create policy usuarios_staff_select_mecanicos on public.usuarios
    for select using (
        public.usuario_rol() in ('admin', 'recepcionista')
        and rol = 'mecanico'
        and activo = true
    );
