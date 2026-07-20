-- ============================================================================
-- RF-05 — Restringir SELECT público de órdenes solo al rol anon
-- (evita que mecánicos autenticados vean órdenes ajenas vía la policy de Realtime)
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================================

drop policy if exists ordenes_anon_select_tracking on public.ordenes_servicio;

create policy ordenes_anon_select_tracking on public.ordenes_servicio
    for select
    to anon
    using (true);
