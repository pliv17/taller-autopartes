-- ============================================================================
-- RF-03 — Patch para seguimiento público + Realtime
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================================

-- 1) Anon puede SELECT órdenes (necesario para que Realtime entregue eventos).
--    La UI pública NO lee esta tabla: solo usa rpc buscar_orden_por_placa
--    (sin DNI/celular/dirección — RNF-04).
drop policy if exists ordenes_anon_select_tracking on public.ordenes_servicio;
create policy ordenes_anon_select_tracking on public.ordenes_servicio
    for select
    to anon
    using (true);

-- 2) Asegurar tabla en publicación Realtime
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'ordenes_servicio'
  ) then
    alter publication supabase_realtime add table public.ordenes_servicio;
  end if;
end $$;

-- 3) RPC: incluye orden_id (filtro Realtime) y solo órdenes activas
drop function if exists public.buscar_orden_por_placa(text);

create function public.buscar_orden_por_placa(p_placa text)
returns table (
    orden_id             uuid,
    placa                text,
    marca                text,
    modelo               text,
    tipo_vehiculo        tipo_vehiculo,
    mecanico             text,
    estado               estado_orden,
    fecha_ingreso        timestamptz,
    ultima_actualizacion timestamptz,
    repuestos            jsonb
)
language sql
security definer
set search_path = public
as $$
    select
        o.id as orden_id,
        v.placa,
        v.marca,
        v.modelo,
        v.tipo_vehiculo,
        u.nombre_completo as mecanico,
        o.estado,
        o.created_at as fecha_ingreso,
        o.updated_at as ultima_actualizacion,
        coalesce(
            (select jsonb_agg(jsonb_build_object('nombre', p.nombre, 'cantidad', orp.cantidad))
             from public.orden_repuestos orp
             join public.productos p on p.id = orp.producto_id
             where orp.orden_id = o.id),
            '[]'::jsonb
        ) as repuestos
    from public.ordenes_servicio o
    join public.vehiculos v on v.id = o.vehiculo_id
    join public.usuarios u on u.id = o.mecanico_id
    where upper(trim(v.placa)) = upper(trim(p_placa))
      and o.estado not in ('entregado', 'cancelado')
    order by o.created_at desc
    limit 1;
$$;

grant execute on function public.buscar_orden_por_placa(text) to anon, authenticated;
