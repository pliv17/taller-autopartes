-- ============================================================================
-- MVP TALLER & AUTOPARTES — SCRIPT COMPLETO DE BASE DE DATOS
-- Motor: PostgreSQL (Supabase)
-- Cubre: RF-01, RF-02, RF-03, RF-04, RF-05, RNF-01, RNF-02, RNF-03, RNF-04
-- Ejecutar completo en: Supabase Dashboard > SQL Editor
-- ============================================================================

-- ============================================================================
-- 0. EXTENSIONES
-- ============================================================================
create extension if not exists pgcrypto; -- necesaria para gen_random_uuid()

-- ============================================================================
-- 1. TIPOS ENUMERADOS
-- ============================================================================
create type rol_usuario      as enum ('admin', 'recepcionista', 'mecanico');
create type tipo_vehiculo    as enum ('mototaxi', 'moto_lineal', 'auto');
create type categoria_producto as enum ('llantas', 'focos', 'timones', 'aceite', 'tubo_escape');
create type estado_orden     as enum ('recibido', 'en_diagnostico', 'en_reparacion', 'listo_entrega', 'entregado', 'cancelado');
create type tipo_entrega     as enum ('local', 'delivery');
create type estado_pedido    as enum ('pendiente', 'pagado', 'entregado', 'cancelado');
create type metodo_pago      as enum ('culqi', 'caja');
create type estado_pago      as enum ('pendiente', 'pagado', 'fallido');

-- ============================================================================
-- 2. TABLAS
-- ============================================================================

-- 2.1 USUARIOS — perfiles de admin, recepcionista y mecánico (RF-02, RF-05)
-- Extiende auth.users de Supabase Auth 1 a 1.
create table public.usuarios (
    id               uuid primary key references auth.users(id) on delete cascade,
    nombre_completo  text not null,
    rol              rol_usuario not null default 'mecanico',
    telefono         text,
    activo           boolean not null default true,
    created_at       timestamptz not null default now()
);
comment on table public.usuarios is 'Perfil de administrador, recepcionista o mecánico. RF-02, RF-05.';

-- 2.2 CLIENTES — datos personales, NUNCA expuestos en consulta pública (RNF-04)
create table public.clientes (
    id               uuid primary key default gen_random_uuid(),
    nombre_completo  text not null,
    dni              text,
    celular          text,
    direccion        text,
    created_at       timestamptz not null default now()
);
comment on table public.clientes is 'Datos personales del cliente. Protegidos por RLS, nunca públicos (RNF-04).';

-- 2.3 VEHICULOS — placa como campo clave indexado (RF-02, RNF-02)
create table public.vehiculos (
    id               uuid primary key default gen_random_uuid(),
    cliente_id       uuid references public.clientes(id) on delete set null,
    placa            text not null unique,
    tipo_vehiculo    tipo_vehiculo not null,
    marca            text not null,
    modelo           text not null,
    created_at       timestamptz not null default now()
);
comment on table public.vehiculos is 'Vehículo asociado a un cliente. Placa indexada para búsqueda < 1s (RNF-02).';

-- Índice explícito sobre placa (además del creado automáticamente por UNIQUE)
create index idx_vehiculos_placa on public.vehiculos (placa);

-- 2.4 PRODUCTOS — catálogo de repuestos (RF-01, RF-05)
create table public.productos (
    id               uuid primary key default gen_random_uuid(),
    nombre           text not null,
    descripcion      text,
    categoria        categoria_producto not null,
    tipo_vehiculo    tipo_vehiculo not null,
    precio           numeric(10,2) not null check (precio >= 0),
    stock            integer not null default 0 check (stock >= 0),
    imagen_url       text,
    activo           boolean not null default true,
    created_at       timestamptz not null default now()
);
comment on table public.productos is 'Catálogo de repuestos con filtros por tipo de vehículo y categoría. RF-01.';

create index idx_productos_filtro on public.productos (tipo_vehiculo, categoria);

-- 2.5 ORDENES_SERVICIO — orden de taller con mecánico asignado (RF-02, RF-03, RF-05)
create table public.ordenes_servicio (
    id               uuid primary key default gen_random_uuid(),
    vehiculo_id      uuid not null references public.vehiculos(id) on delete cascade,
    mecanico_id      uuid not null references public.usuarios(id),
    estado           estado_orden not null default 'recibido',
    observaciones    text,
    created_at       timestamptz not null default now(),
    updated_at       timestamptz not null default now()
);
comment on table public.ordenes_servicio is 'Orden de servicio del taller. Estado impulsa la barra de progreso pública. RF-02, RF-03.';

-- Búsqueda rápida de la orden más reciente por vehículo (soporta RF-03 + RNF-02)
create index idx_ordenes_vehiculo_fecha on public.ordenes_servicio (vehiculo_id, created_at desc);
-- Dashboard del mecánico: solo sus órdenes activas (RF-05)
create index idx_ordenes_mecanico_activas on public.ordenes_servicio (mecanico_id)
    where estado not in ('entregado', 'cancelado');

-- 2.6 ORDEN_REPUESTOS — repuestos ya instalados en una orden (RF-03)
create table public.orden_repuestos (
    id               uuid primary key default gen_random_uuid(),
    orden_id         uuid not null references public.ordenes_servicio(id) on delete cascade,
    producto_id      uuid not null references public.productos(id),
    cantidad         integer not null default 1 check (cantidad > 0),
    precio_unitario  numeric(10,2) not null check (precio_unitario >= 0),
    created_at       timestamptz not null default now()
);
comment on table public.orden_repuestos is 'Repuestos instalados en una orden de servicio, visibles en el tracking público. RF-03.';

create index idx_orden_repuestos_orden on public.orden_repuestos (orden_id);

-- 2.7 PEDIDOS — pedidos del catálogo online (RF-01, RF-04)
create table public.pedidos (
    id               uuid primary key default gen_random_uuid(),
    codigo_pedido    text unique, -- se autogenera con trigger (ver sección 3)
    cliente_id       uuid references public.clientes(id) on delete set null,
    tipo_entrega     tipo_entrega not null,
    direccion_delivery text,
    estado_pedido    estado_pedido not null default 'pendiente',
    total            numeric(10,2) not null default 0,
    created_at       timestamptz not null default now()
);
comment on table public.pedidos is 'Pedido de repuestos generado desde el catálogo, con ID único. RF-01.';

create index idx_pedidos_codigo on public.pedidos (codigo_pedido);

-- 2.8 PEDIDO_ITEMS — detalle de productos por pedido (RF-01)
create table public.pedido_items (
    id               uuid primary key default gen_random_uuid(),
    pedido_id        uuid not null references public.pedidos(id) on delete cascade,
    producto_id      uuid not null references public.productos(id),
    cantidad         integer not null check (cantidad > 0),
    precio_unitario  numeric(10,2) not null check (precio_unitario >= 0)
);
comment on table public.pedido_items is 'Detalle de productos incluidos en un pedido. RF-01.';

create index idx_pedido_items_pedido on public.pedido_items (pedido_id);

-- 2.9 PAGOS — checkout con Culqi o pago en caja (RF-04)
create table public.pagos (
    id                 uuid primary key default gen_random_uuid(),
    orden_servicio_id  uuid references public.ordenes_servicio(id) on delete cascade,
    pedido_id          uuid references public.pedidos(id) on delete cascade,
    metodo_pago        metodo_pago not null,
    monto              numeric(10,2) not null check (monto >= 0),
    estado_pago        estado_pago not null default 'pendiente',
    referencia_culqi   text,
    registrado_por     uuid references public.usuarios(id),
    created_at         timestamptz not null default now(),
    constraint chk_pago_una_referencia check (
        (orden_servicio_id is not null and pedido_id is null) or
        (orden_servicio_id is null and pedido_id is not null)
    )
);
comment on table public.pagos is 'Pago por Culqi (tarjeta) o registrado manualmente en caja. RF-04.';

-- ============================================================================
-- 3. FUNCIONES Y TRIGGERS DE APOYO
-- ============================================================================

-- 3.1 Normaliza la placa a mayúsculas/sin espacios antes de guardar (RNF-02)
create or replace function public.normalizar_placa()
returns trigger language plpgsql as $$
begin
    new.placa := upper(trim(new.placa));
    return new;
end;
$$;

create trigger trg_vehiculos_normalizar_placa
before insert or update on public.vehiculos
for each row execute function public.normalizar_placa();

-- 3.2 Actualiza updated_at automáticamente en ordenes_servicio (RF-03, RF-05)
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
    new.updated_at := now();
    return new;
end;
$$;

create trigger trg_ordenes_updated_at
before update on public.ordenes_servicio
for each row execute function public.set_updated_at();

-- 3.3 Genera código de pedido legible tipo PED-000123 (RF-01)
create sequence if not exists public.pedidos_codigo_seq start 1;

create or replace function public.generar_codigo_pedido()
returns trigger language plpgsql as $$
begin
    if new.codigo_pedido is null then
        new.codigo_pedido := 'PED-' || lpad(nextval('public.pedidos_codigo_seq')::text, 6, '0');
    end if;
    return new;
end;
$$;

create trigger trg_pedidos_codigo
before insert on public.pedidos
for each row execute function public.generar_codigo_pedido();

-- 3.4 Recalcula el total del pedido cuando cambian sus items (RF-01, RF-04)
create or replace function public.recalcular_total_pedido()
returns trigger language plpgsql as $$
declare
    v_pedido_id uuid;
begin
    v_pedido_id := coalesce(new.pedido_id, old.pedido_id);
    update public.pedidos
    set total = (
        select coalesce(sum(cantidad * precio_unitario), 0)
        from public.pedido_items
        where pedido_id = v_pedido_id
    )
    where id = v_pedido_id;
    return null;
end;
$$;

create trigger trg_recalcular_total_pedido
after insert or update or delete on public.pedido_items
for each row execute function public.recalcular_total_pedido();

-- 3.5 Crea automáticamente el perfil en "usuarios" cuando alguien se registra
-- con Supabase Auth (rol por defecto: mecanico; se debe reasignar a admin
-- manualmente desde el panel para las cuentas de administrador).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
    insert into public.usuarios (id, nombre_completo, rol)
    values (new.id, coalesce(new.raw_user_meta_data->>'nombre_completo', new.email), 'mecanico');
    return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 3.6 Helper para leer el rol del usuario autenticado (usado en RLS)
create or replace function public.usuario_rol()
returns rol_usuario
language sql
security definer set search_path = public
as $$
    select rol from public.usuarios where id = auth.uid();
$$;

-- ============================================================================
-- 4. FUNCIÓN PÚBLICA DE SEGUIMIENTO POR PLACA (RF-03 + RNF-04)
-- ----------------------------------------------------------------------------
-- Expone SOLO los campos permitidos al público (sin login). No usar SELECT
-- directo sobre las tablas desde el cliente: usar siempre esta función vía
-- supabase.rpc('buscar_orden_por_placa', { p_placa: '...' }).
-- ============================================================================
create or replace function public.buscar_orden_por_placa(p_placa text)
returns table (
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
    from public.ordenes_servicio o-- ============================================================================
-- MVP TALLER & AUTOPARTES — SCRIPT COMPLETO DE BASE DE DATOS
-- Motor: PostgreSQL (Supabase)
-- Cubre: RF-01, RF-02, RF-03, RF-04, RF-05, RNF-01, RNF-02, RNF-03, RNF-04
-- Ejecutar completo en: Supabase Dashboard > SQL Editor
-- =================================================================…===========
-- FIN DEL SCRIPT
-- ============================================================================
    join public.vehiculos v on v.id = o.vehiculo_id
    join public.usuarios u on u.id = o.mecanico_id
    where upper(trim(v.placa)) = upper(trim(p_placa))
    order by o.created_at desc
    limit 1;
$$;

grant execute on function public.buscar_orden_por_placa(text) to anon, authenticated;

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.usuarios         enable row level security;
alter table public.clientes         enable row level security;
alter table public.vehiculos        enable row level security;
alter table public.productos        enable row level security;
alter table public.ordenes_servicio enable row level security;
alter table public.orden_repuestos  enable row level security;
alter table public.pedidos          enable row level security;
alter table public.pedido_items     enable row level security;
alter table public.pagos            enable row level security;

-- 5.1 USUARIOS: cada quien ve su propio perfil; admin ve/edita todos
create policy usuarios_select_propio on public.usuarios
    for select using (id = auth.uid() or public.usuario_rol() = 'admin');
create policy usuarios_admin_gestiona on public.usuarios
    for all using (public.usuario_rol() = 'admin') with check (public.usuario_rol() = 'admin');

-- 5.2 CLIENTES: solo staff interno (admin/recepcionista). RNF-04.
create policy clientes_staff on public.clientes
    for all using (public.usuario_rol() in ('admin','recepcionista'))
    with check (public.usuario_rol() in ('admin','recepcionista'));

-- 5.3 VEHICULOS: staff full; mecánico solo ve vehículos de sus órdenes
create policy vehiculos_staff on public.vehiculos
    for all using (public.usuario_rol() in ('admin','recepcionista'))
    with check (public.usuario_rol() in ('admin','recepcionista'));
create policy vehiculos_mecanico_select on public.vehiculos
    for select using (
        exists (
            select 1 from public.ordenes_servicio o
            where o.vehiculo_id = vehiculos.id and o.mecanico_id = auth.uid()
        )
    );

-- 5.4 PRODUCTOS: lectura pública de productos activos (catálogo, RF-01);
-- gestión (crear/editar/borrar) solo admin.
create policy productos_public_select on public.productos
    for select using (activo = true);
create policy productos_admin_gestiona on public.productos
    for all using (public.usuario_rol() = 'admin') with check (public.usuario_rol() = 'admin');

-- 5.5 ORDENES_SERVICIO: staff full; mecánico ve y actualiza solo las suyas
create policy ordenes_staff on public.ordenes_servicio
    for all using (public.usuario_rol() in ('admin','recepcionista'))
    with check (public.usuario_rol() in ('admin','recepcionista'));
create policy ordenes_mecanico_select on public.ordenes_servicio
    for select using (mecanico_id = auth.uid());
create policy ordenes_mecanico_update on public.ordenes_servicio
    for update using (mecanico_id = auth.uid()) with check (mecanico_id = auth.uid());

-- 5.6 ORDEN_REPUESTOS: staff full; mecánico gestiona repuestos de sus órdenes
create policy orden_repuestos_gestion on public.orden_repuestos
    for all using (
        public.usuario_rol() in ('admin','recepcionista') or
        exists (
            select 1 from public.ordenes_servicio o
            where o.id = orden_repuestos.orden_id and o.mecanico_id = auth.uid()
        )
    )
    with check (
        public.usuario_rol() in ('admin','recepcionista') or
        exists (
            select 1 from public.ordenes_servicio o
            where o.id = orden_repuestos.orden_id and o.mecanico_id = auth.uid()
        )
    );

-- 5.7 PEDIDOS: cualquiera (incluso sin login) puede crear un pedido desde el
-- catálogo; solo staff puede leer/gestionar el listado completo.
create policy pedidos_public_insert on public.pedidos
    for insert with check (true);
create policy pedidos_staff on public.pedidos
    for all using (public.usuario_rol() in ('admin','recepcionista'))
    with check (public.usuario_rol() in ('admin','recepcionista'));

-- 5.8 PEDIDO_ITEMS: mismo criterio que pedidos
create policy pedido_items_public_insert on public.pedido_items
    for insert with check (true);
create policy pedido_items_staff on public.pedido_items
    for all using (public.usuario_rol() in ('admin','recepcionista'))
    with check (public.usuario_rol() in ('admin','recepcionista'));

-- 5.9 PAGOS: gestión solo staff. Los pagos con Culqi se insertan desde el
-- backend (API route) usando la service_role key, que ignora RLS.
create policy pagos_staff on public.pagos
    for all using (public.usuario_rol() in ('admin','recepcionista'))
    with check (public.usuario_rol() in ('admin','recepcionista'));

-- ============================================================================
-- 6. REALTIME (RF-03 — barra de progreso en vivo)
-- ============================================================================
alter publication supabase_realtime add table public.ordenes_servicio;

-- ============================================================================
-- 7. DATOS SEMILLA MÍNIMOS (opcional, útiles para probar el Hito 1)
-- ============================================================================
insert into public.productos (nombre, descripcion, categoria, tipo_vehiculo, precio, stock) values
    ('Llanta 4.00-8 reforzada', 'Llanta delantera para mototaxi', 'llantas', 'mototaxi', 89.90, 20),
    ('Foco H4 12V', 'Foco delantero halógeno universal', 'focos', 'moto_lineal', 15.50, 50),
    ('Timón deportivo aluminio', 'Timón para moto lineal 22mm', 'timones', 'moto_lineal', 65.00, 15),
    ('Aceite 20W50 1L', 'Aceite mineral para motor 4 tiempos', 'aceite', 'auto', 28.00, 100),
    ('Tubo de escape deportivo', 'Tubo de escape universal acero inoxidable', 'tubo_escape', 'auto', 210.00, 8);

-- ============================================================================
-- FIN DEL SCRIPT
-- ============================================================================
