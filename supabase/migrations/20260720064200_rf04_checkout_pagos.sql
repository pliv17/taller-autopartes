-- ============================================================================
-- RF-04 — Patch para simulación de pagos con Culqi e integración en tracking
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================================

-- 1) Actualizar buscar_orden_por_placa para retornar estado de pago y total de repuestos
drop function if exists public.buscar_orden_por_placa(text);

create or replace function public.buscar_orden_por_placa(p_placa text)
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
    repuestos            jsonb,
    pago_estado          text,
    total_repuestos      numeric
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
        ) as repuestos,
        coalesce(
            (select estado_pago::text from public.pagos where orden_servicio_id = o.id and estado_pago = 'pagado' limit 1),
            'pendiente'
        ) as pago_estado,
        coalesce(
            (select sum(orp.cantidad * orp.precio_unitario)
             from public.orden_repuestos orp
             where orp.orden_id = o.id),
            0.00
        ) as total_repuestos
    from public.ordenes_servicio o
    join public.vehiculos v on v.id = o.vehiculo_id
    join public.usuarios u on u.id = o.mecanico_id
    where upper(trim(v.placa)) = upper(trim(p_placa))
      and o.estado not in ('entregado', 'cancelado')
    order by o.created_at desc
    limit 1;
$$;

grant execute on function public.buscar_orden_por_placa(text) to anon, authenticated;


-- 2) RPC para pagar un pedido con Culqi (simulado)
create or replace function public.pagar_pedido_con_culqi(
    p_pedido_id uuid,
    p_monto numeric,
    p_referencia text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_existe boolean;
begin
    select exists(select 1 from public.pedidos where id = p_pedido_id) into v_existe;
    if not v_existe then
        return jsonb_build_object('ok', false, 'error', 'El pedido no existe.');
    end if;

    -- Insertar el pago
    insert into public.pagos (
        pedido_id,
        metodo_pago,
        monto,
        estado_pago,
        referencia_culqi
    ) values (
        p_pedido_id,
        'culqi',
        p_monto,
        'pagado',
        p_referencia
    );

    -- Actualizar el pedido a pagado
    update public.pedidos
    set estado_pedido = 'pagado'
    where id = p_pedido_id;

    return jsonb_build_object('ok', true);
exception when others then
    return jsonb_build_object('ok', false, 'error', SQLERRM);
end;
$$;

grant execute on function public.pagar_pedido_con_culqi(uuid, numeric, text) to anon, authenticated;


-- 3) RPC para pagar una orden de servicio con Culqi (simulado)
create or replace function public.pagar_orden_con_culqi(
    p_orden_id uuid,
    p_monto numeric,
    p_referencia text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_existe boolean;
begin
    select exists(select 1 from public.ordenes_servicio where id = p_orden_id) into v_existe;
    if not v_existe then
        return jsonb_build_object('ok', false, 'error', 'La orden de servicio no existe.');
    end if;

    -- Insertar el pago
    insert into public.pagos (
        orden_servicio_id,
        metodo_pago,
        monto,
        estado_pago,
        referencia_culqi
    ) values (
        p_orden_id,
        'culqi',
        p_monto,
        'pagado',
        p_referencia
    );

    return jsonb_build_object('ok', true);
exception when others then
    return jsonb_build_object('ok', false, 'error', SQLERRM);
end;
$$;

grant execute on function public.pagar_orden_con_culqi(uuid, numeric, text) to anon, authenticated;
