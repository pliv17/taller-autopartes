-- ============================================================================
-- MVP TALLER & AUTOPARTES — SCRIPT DE SEED (DATOS DE PRUEBA)
-- Requiere haber ejecutado antes: database-schema.sql
-- Ejecutar completo en: Supabase Dashboard > SQL Editor
--
-- Contenido aproximado:
--   6 usuarios (1 admin, 1 recepcionista, 4 mecánicos)
--   10 clientes
--   12 vehículos
--   15 productos (3 por cada categoría)
--   15 órdenes de servicio (varios estados, incluye vehículos con historial)
--   13 repuestos instalados en órdenes
--   10 pedidos del catálogo
--   ~15 items de pedido
--   11 pagos (Culqi y caja)
--
-- Usa IDs fijos (uuid literales) para que las tablas se puedan referenciar
-- entre sí con claridad. Todos los INSERT llevan ON CONFLICT DO NOTHING,
-- así que el script se puede volver a ejecutar sin duplicar datos.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- OPCIONAL: descomentar para limpiar todo antes de volver a sembrar datos.
-- ----------------------------------------------------------------------------
-- truncate table public.pagos, public.pedido_items, public.pedidos,
--   public.orden_repuestos, public.ordenes_servicio, public.productos,
--   public.vehiculos, public.clientes cascade;
-- delete from auth.users where email like '%@tallerautopartes.pe';

-- ============================================================================
-- 1. USUARIOS (admin, recepcionista, 4 mecánicos)
-- ----------------------------------------------------------------------------
-- Se insertan directamente en auth.users (solo válido para seed de desarrollo,
-- no para producción). El trigger on_auth_user_created crea automáticamente
-- el perfil en public.usuarios con rol "mecanico" por defecto; luego se
-- actualiza el rol de admin y recepcionista.
-- Contraseña de todas las cuentas semilla: Taller123!
-- ============================================================================

insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data,
    confirmation_token, recovery_token, email_change_token_new, email_change
) values
    ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000001',
     'authenticated', 'authenticated', 'admin@tallerautopartes.pe', crypt('Taller123!', gen_salt('bf')),
     now(), now(), now(), '{"provider":"email","providers":["email"]}',
     '{"nombre_completo":"Roberto Salazar Quispe"}', '', '', '', ''),

    ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000002',
     'authenticated', 'authenticated', 'recepcion@tallerautopartes.pe', crypt('Taller123!', gen_salt('bf')),
     now(), now(), now(), '{"provider":"email","providers":["email"]}',
     '{"nombre_completo":"Lucía Fernández Ramos"}', '', '', '', ''),

    ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000011',
     'authenticated', 'authenticated', 'carlos.mecanico@tallerautopartes.pe', crypt('Taller123!', gen_salt('bf')),
     now(), now(), now(), '{"provider":"email","providers":["email"]}',
     '{"nombre_completo":"Carlos Huamán Rojas"}', '', '', '', ''),

    ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000012',
     'authenticated', 'authenticated', 'jorge.mecanico@tallerautopartes.pe', crypt('Taller123!', gen_salt('bf')),
     now(), now(), now(), '{"provider":"email","providers":["email"]}',
     '{"nombre_completo":"Jorge Espinoza Díaz"}', '', '', '', ''),

    ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000013',
     'authenticated', 'authenticated', 'miguel.mecanico@tallerautopartes.pe', crypt('Taller123!', gen_salt('bf')),
     now(), now(), now(), '{"provider":"email","providers":["email"]}',
     '{"nombre_completo":"Miguel Cárdenas Vega"}', '', '', '', ''),

    ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000014',
     'authenticated', 'authenticated', 'pedro.mecanico@tallerautopartes.pe', crypt('Taller123!', gen_salt('bf')),
     now(), now(), now(), '{"provider":"email","providers":["email"]}',
     '{"nombre_completo":"Pedro Ramírez Soto"}', '', '', '', '')
on conflict (id) do nothing;

-- Ajuste de roles (el trigger asigna "mecanico" por defecto a todos)
update public.usuarios set rol = 'admin', telefono = '969111001' where id = 'a0000000-0000-0000-0000-000000000001';
update public.usuarios set rol = 'recepcionista', telefono = '969111002' where id = 'a0000000-0000-0000-0000-000000000002';
update public.usuarios set telefono = '969111011' where id = 'a0000000-0000-0000-0000-000000000011';
update public.usuarios set telefono = '969111012' where id = 'a0000000-0000-0000-0000-000000000012';
update public.usuarios set telefono = '969111013' where id = 'a0000000-0000-0000-0000-000000000013';
update public.usuarios set telefono = '969111014' where id = 'a0000000-0000-0000-0000-000000000014';

-- ============================================================================
-- 2. CLIENTES (10)
-- ============================================================================
insert into public.clientes (id, nombre_completo, dni, celular, direccion) values
    ('c0000000-0000-0000-0000-000000000001', 'Ana Torres Medina',       '45678912', '987654321', 'Av. Grau 456, Piura'),
    ('c0000000-0000-0000-0000-000000000002', 'Luis Chávez Paredes',     '41235678', '987654322', 'Calle Loreto 123, Piura'),
    ('c0000000-0000-0000-0000-000000000003', 'Rosa Delgado Ríos',       '42356789', '987654323', 'Jr. Tacna 789, Piura'),
    ('c0000000-0000-0000-0000-000000000004', 'Jorge Villanueva Castro', '43467890', '987654324', 'Urb. Los Ficus Mz A Lote 5, Piura'),
    ('c0000000-0000-0000-0000-000000000005', 'Elena Guerrero Palacios', '44578901', '987654325', 'Av. Sánchez Cerro 234, Piura'),
    ('c0000000-0000-0000-0000-000000000006', 'Manuel Flores Aguilar',   '45689012', '987654326', 'Calle Cusco 321, Piura'),
    ('c0000000-0000-0000-0000-000000000007', 'Patricia Núñez Silva',    '46790123', '987654327', 'Av. Panamericana Norte km 2, Piura'),
    ('c0000000-0000-0000-0000-000000000008', 'Diego Salinas Vargas',    '47801234', '987654328', 'Urb. San Eduardo Mz D Lote 12, Piura'),
    ('c0000000-0000-0000-0000-000000000009', 'Carmen Ojeda Bravo',      '48912345', '987654329', 'Calle Huancavelica 654, Piura'),
    ('c0000000-0000-0000-0000-000000000010', 'Fernando Reyes Campos',   '49023456', '987654330', 'Av. Chirichigno 987, Piura')
on conflict (id) do nothing;

-- ============================================================================
-- 3. VEHICULOS (12) — dos clientes con más de un vehículo
-- ============================================================================
insert into public.vehiculos (id, cliente_id, placa, tipo_vehiculo, marca, modelo) values
    ('v0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'MTX-101', 'mototaxi',    'Bajaj',   'RE'),
    ('v0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'MTX-102', 'mototaxi',    'TVS',     'King'),
    ('v0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000003', 'MTX-103', 'mototaxi',    'Bajaj',   'RE'),
    ('v0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000004', 'MTX-104', 'mototaxi',    'Wanxin',  'WX150'),
    ('v0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000005', 'MTL-201', 'moto_lineal', 'Honda',   'CB110'),
    ('v0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000006', 'MTL-202', 'moto_lineal', 'Yamaha',  'FZ 2.0'),
    ('v0000000-0000-0000-0000-000000000007', 'c0000000-0000-0000-0000-000000000007', 'MTL-203', 'moto_lineal', 'Suzuki',  'GN125'),
    ('v0000000-0000-0000-0000-000000000008', 'c0000000-0000-0000-0000-000000000008', 'MTL-204', 'moto_lineal', 'Honda',   'XR150L'),
    ('v0000000-0000-0000-0000-000000000009', 'c0000000-0000-0000-0000-000000000009', 'ABC-301', 'auto',        'Toyota',  'Yaris'),
    ('v0000000-0000-0000-0000-000000000010', 'c0000000-0000-0000-0000-000000000010', 'ABC-302', 'auto',        'Hyundai', 'Accent'),
    ('v0000000-0000-0000-0000-000000000011', 'c0000000-0000-0000-0000-000000000001', 'ABC-303', 'auto',        'Kia',     'Rio'),
    ('v0000000-0000-0000-0000-000000000012', 'c0000000-0000-0000-0000-000000000005', 'MTX-105', 'mototaxi',    'Bajaj',   'RE')
on conflict (id) do nothing;

-- ============================================================================
-- 4. PRODUCTOS (15) — 3 por categoría, cubriendo los 3 tipos de vehículo
-- ============================================================================
insert into public.productos (id, nombre, descripcion, categoria, tipo_vehiculo, precio, stock) values
    ('p0000000-0000-0000-0000-000000000001', 'Llanta 4.00-8 reforzada',        'Llanta delantera para mototaxi',        'llantas',     'mototaxi',    89.90, 20),
    ('p0000000-0000-0000-0000-000000000002', 'Llanta 90/90-18',                'Llanta para moto lineal',                'llantas',     'moto_lineal', 75.00, 25),
    ('p0000000-0000-0000-0000-000000000003', 'Llanta 185/65 R15',              'Llanta para auto sedán/hatchback',       'llantas',     'auto',        250.00, 10),
    ('p0000000-0000-0000-0000-000000000004', 'Foco H4 12V',                    'Foco delantero halógeno universal',      'focos',       'moto_lineal', 15.50, 50),
    ('p0000000-0000-0000-0000-000000000005', 'Foco LED delantero mototaxi',    'Foco led de alta intensidad',            'focos',       'mototaxi',    22.00, 30),
    ('p0000000-0000-0000-0000-000000000006', 'Foco halógeno H7 auto',          'Foco delantero para auto',                'focos',       'auto',        35.00, 40),
    ('p0000000-0000-0000-0000-000000000007', 'Timón deportivo aluminio',       'Timón para moto lineal 22mm',            'timones',     'moto_lineal', 65.00, 15),
    ('p0000000-0000-0000-0000-000000000008', 'Timón mototaxi reforzado',       'Timón completo con manubrio reforzado',  'timones',     'mototaxi',    80.00, 12),
    ('p0000000-0000-0000-0000-000000000009', 'Volante deportivo auto',         'Volante deportivo universal 350mm',      'timones',     'auto',        320.00, 5),
    ('p0000000-0000-0000-0000-000000000010', 'Aceite 20W50 1L',                'Aceite mineral para motor 4 tiempos',    'aceite',      'auto',        28.00, 100),
    ('p0000000-0000-0000-0000-000000000011', 'Aceite 2T mototaxi 1L',          'Aceite para motor 2 tiempos',            'aceite',      'mototaxi',    18.00, 60),
    ('p0000000-0000-0000-0000-000000000012', 'Aceite 10W40 moto 1L',           'Aceite semisintético para moto lineal',  'aceite',      'moto_lineal', 24.00, 70),
    ('p0000000-0000-0000-0000-000000000013', 'Tubo de escape deportivo',       'Tubo de escape universal acero inox.',   'tubo_escape', 'auto',        210.00, 8),
    ('p0000000-0000-0000-0000-000000000014', 'Tubo de escape mototaxi',        'Tubo de escape completo para mototaxi',  'tubo_escape', 'mototaxi',    95.00, 10),
    ('p0000000-0000-0000-0000-000000000015', 'Tubo de escape moto lineal',     'Tubo de escape deportivo para moto',     'tubo_escape', 'moto_lineal', 110.00, 10)
on conflict (id) do nothing;

-- ============================================================================
-- 5. ORDENES_SERVICIO (15) — estados variados, incluye vehículos con historial
-- ============================================================================
insert into public.ordenes_servicio (id, vehiculo_id, mecanico_id, estado, observaciones, created_at) values
    ('o0000000-0000-0000-0000-000000000001', 'v0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000011', 'entregado',      'Cambio de llanta delantera y aceite', now() - interval '14 days'),
    ('o0000000-0000-0000-0000-000000000002', 'v0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000012', 'entregado',      'Cambio de focos delanteros',           now() - interval '13 days'),
    ('o0000000-0000-0000-0000-000000000003', 'v0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000013', 'listo_entrega',  'Cambio de timón, pendiente recojo',    now() - interval '10 days'),
    ('o0000000-0000-0000-0000-000000000004', 'v0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000014', 'listo_entrega',  'Tubo de escape y aceite reemplazados', now() - interval '9 days'),
    ('o0000000-0000-0000-0000-000000000005', 'v0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000011', 'en_reparacion',  'Cambio de llanta en proceso',          now() - interval '8 days'),
    ('o0000000-0000-0000-0000-000000000006', 'v0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000012', 'en_reparacion',  'Revisión eléctrica y cambio de aceite',now() - interval '7 days'),
    ('o0000000-0000-0000-0000-000000000007', 'v0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000013', 'en_reparacion',  'Cambio de timón',                      now() - interval '6 days'),
    ('o0000000-0000-0000-0000-000000000008', 'v0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000014', 'en_diagnostico', 'Revisión de motor por ruido extraño',  now() - interval '5 days'),
    ('o0000000-0000-0000-0000-000000000009', 'v0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000011', 'en_diagnostico', 'Revisión de frenos',                   now() - interval '4 days'),
    ('o0000000-0000-0000-0000-000000000010', 'v0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000012', 'en_diagnostico', 'Revisión de suspensión',               now() - interval '3 days'),
    ('o0000000-0000-0000-0000-000000000011', 'v0000000-0000-0000-0000-000000000011', 'a0000000-0000-0000-0000-000000000013', 'recibido',       'Recepción por mantenimiento general',  now() - interval '2 days'),
    ('o0000000-0000-0000-0000-000000000012', 'v0000000-0000-0000-0000-000000000012', 'a0000000-0000-0000-0000-000000000014', 'recibido',       'Recepción por revisión técnica',       now() - interval '1 day'),
    ('o0000000-0000-0000-0000-000000000013', 'v0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000012', 'recibido',       'Segunda visita: ruido en motor',       now()),
    ('o0000000-0000-0000-0000-000000000014', 'v0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000012', 'cancelado',      'Cliente canceló, buscó otro taller',   now() - interval '20 days'),
    ('o0000000-0000-0000-0000-000000000015', 'v0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000013', 'entregado',      'Visita anterior: cambio de aceite y foco', now() - interval '25 days')
on conflict (id) do nothing;

-- ============================================================================
-- 6. ORDEN_REPUESTOS — repuestos instalados en órdenes avanzadas
-- ============================================================================
insert into public.orden_repuestos (id, orden_id, producto_id, cantidad, precio_unitario) values
    ('r0000000-0000-0000-0000-000000000001', 'o0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000001', 1, 89.90),
    ('r0000000-0000-0000-0000-000000000002', 'o0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000011', 1, 18.00),
    ('r0000000-0000-0000-0000-000000000003', 'o0000000-0000-0000-0000-000000000002', 'p0000000-0000-0000-0000-000000000005', 2, 22.00),
    ('r0000000-0000-0000-0000-000000000004', 'o0000000-0000-0000-0000-000000000003', 'p0000000-0000-0000-0000-000000000008', 1, 80.00),
    ('r0000000-0000-0000-0000-000000000005', 'o0000000-0000-0000-0000-000000000004', 'p0000000-0000-0000-0000-000000000014', 1, 95.00),
    ('r0000000-0000-0000-0000-000000000006', 'o0000000-0000-0000-0000-000000000004', 'p0000000-0000-0000-0000-000000000011', 1, 18.00),
    ('r0000000-0000-0000-0000-000000000007', 'o0000000-0000-0000-0000-000000000005', 'p0000000-0000-0000-0000-000000000002', 1, 75.00),
    ('r0000000-0000-0000-0000-000000000008', 'o0000000-0000-0000-0000-000000000006', 'p0000000-0000-0000-0000-000000000004', 1, 15.50),
    ('r0000000-0000-0000-0000-000000000009', 'o0000000-0000-0000-0000-000000000006', 'p0000000-0000-0000-0000-000000000012', 1, 24.00),
    ('r0000000-0000-0000-0000-000000000010', 'o0000000-0000-0000-0000-000000000007', 'p0000000-0000-0000-0000-000000000007', 1, 65.00),
    ('r0000000-0000-0000-0000-000000000011', 'o0000000-0000-0000-0000-000000000015', 'p0000000-0000-0000-0000-000000000010', 1, 28.00),
    ('r0000000-0000-0000-0000-000000000012', 'o0000000-0000-0000-0000-000000000015', 'p0000000-0000-0000-0000-000000000006', 2, 35.00)
on conflict (id) do nothing;

-- ============================================================================
-- 7. PEDIDOS (10) — el código se autogenera con el trigger (PED-000001, ...)
-- ============================================================================
insert into public.pedidos (id, cliente_id, tipo_entrega, direccion_delivery, estado_pedido, created_at) values
    ('d0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'delivery', 'Calle Loreto 123, Piura',            'pagado',    now() - interval '6 days'),
    ('d0000000-0000-0000-0000-000000000002', null,                                    'local',    null,                                  'pendiente', now() - interval '5 days'),
    ('d0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000004', 'delivery', 'Urb. Los Ficus Mz A Lote 5, Piura',  'pagado',    now() - interval '5 days'),
    ('d0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000006', 'local',    null,                                  'entregado', now() - interval '4 days'),
    ('d0000000-0000-0000-0000-000000000005', null,                                    'delivery', 'Urb. San Eduardo Mz D Lote 12',       'cancelado', now() - interval '4 days'),
    ('d0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000008', 'local',    null,                                  'pagado',    now() - interval '3 days'),
    ('d0000000-0000-0000-0000-000000000007', 'c0000000-0000-0000-0000-000000000003', 'delivery', 'Jr. Tacna 789, Piura',               'pendiente', now() - interval '2 days'),
    ('d0000000-0000-0000-0000-000000000008', null,                                    'local',    null,                                  'pagado',    now() - interval '2 days'),
    ('d0000000-0000-0000-0000-000000000009', 'c0000000-0000-0000-0000-000000000009', 'delivery', 'Av. Sánchez Cerro 234, Piura',       'entregado', now() - interval '1 day'),
    ('d0000000-0000-0000-0000-000000000010', 'c0000000-0000-0000-0000-000000000007', 'local',    null,                                  'pendiente', now())
on conflict (id) do nothing;

-- ============================================================================
-- 8. PEDIDO_ITEMS — el total del pedido se recalcula automáticamente (trigger)
-- ============================================================================
insert into public.pedido_items (id, pedido_id, producto_id, cantidad, precio_unitario) values
    ('i0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000004', 2, 15.50),
    ('i0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000012', 1, 24.00),
    ('i0000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000002', 'p0000000-0000-0000-0000-000000000011', 2, 18.00),
    ('i0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000003', 'p0000000-0000-0000-0000-000000000009', 1, 320.00),
    ('i0000000-0000-0000-0000-000000000005', 'd0000000-0000-0000-0000-000000000004', 'p0000000-0000-0000-0000-000000000001', 1, 89.90),
    ('i0000000-0000-0000-0000-000000000006', 'd0000000-0000-0000-0000-000000000005', 'p0000000-0000-0000-0000-000000000013', 1, 210.00),
    ('i0000000-0000-0000-0000-000000000007', 'd0000000-0000-0000-0000-000000000006', 'p0000000-0000-0000-0000-000000000005', 1, 22.00),
    ('i0000000-0000-0000-0000-000000000008', 'd0000000-0000-0000-0000-000000000006', 'p0000000-0000-0000-0000-000000000008', 1, 80.00),
    ('i0000000-0000-0000-0000-000000000009', 'd0000000-0000-0000-0000-000000000007', 'p0000000-0000-0000-0000-000000000010', 2, 28.00),
    ('i0000000-0000-0000-0000-000000000010', 'd0000000-0000-0000-0000-000000000007', 'p0000000-0000-0000-0000-000000000006', 1, 35.00),
    ('i0000000-0000-0000-0000-000000000011', 'd0000000-0000-0000-0000-000000000008', 'p0000000-0000-0000-0000-000000000002', 1, 75.00),
    ('i0000000-0000-0000-0000-000000000012', 'd0000000-0000-0000-0000-000000000009', 'p0000000-0000-0000-0000-000000000015', 1, 110.00),
    ('i0000000-0000-0000-0000-000000000013', 'd0000000-0000-0000-0000-000000000009', 'p0000000-0000-0000-0000-000000000012', 2, 24.00),
    ('i0000000-0000-0000-0000-000000000014', 'd0000000-0000-0000-0000-000000000010', 'p0000000-0000-0000-0000-000000000007', 1, 65.00)
on conflict (id) do nothing;

-- ============================================================================
-- 9. PAGOS — Culqi (tarjeta) y Caja (efectivo), para pedidos y órdenes pagadas
-- ============================================================================
insert into public.pagos (id, orden_servicio_id, pedido_id, metodo_pago, monto, estado_pago, referencia_culqi, registrado_por, created_at) values
    -- Pagos de pedidos
    ('g0000000-0000-0000-0000-000000000001', null, 'd0000000-0000-0000-0000-000000000001', 'culqi', 55.00,  'pagado', 'chr_test_00001', null, now() - interval '6 days'),
    ('g0000000-0000-0000-0000-000000000002', null, 'd0000000-0000-0000-0000-000000000003', 'culqi', 320.00, 'pagado', 'chr_test_00002', null, now() - interval '5 days'),
    ('g0000000-0000-0000-0000-000000000003', null, 'd0000000-0000-0000-0000-000000000004', 'caja',  89.90,  'pagado', null, 'a0000000-0000-0000-0000-000000000001', now() - interval '4 days'),
    ('g0000000-0000-0000-0000-000000000004', null, 'd0000000-0000-0000-0000-000000000006', 'caja',  102.00, 'pagado', null, 'a0000000-0000-0000-0000-000000000002', now() - interval '3 days'),
    ('g0000000-0000-0000-0000-000000000005', null, 'd0000000-0000-0000-0000-000000000008', 'culqi', 75.00,  'pagado', 'chr_test_00003', null, now() - interval '2 days'),
    ('g0000000-0000-0000-0000-000000000006', null, 'd0000000-0000-0000-0000-000000000009', 'caja',  158.00, 'pagado', null, 'a0000000-0000-0000-0000-000000000002', now() - interval '1 day'),
    -- Pagos de órdenes de servicio
    ('g0000000-0000-0000-0000-000000000007', 'o0000000-0000-0000-0000-000000000001', null, 'caja',  107.90, 'pagado', null, 'a0000000-0000-0000-0000-000000000001', now() - interval '12 days'),
    ('g0000000-0000-0000-0000-000000000008', 'o0000000-0000-0000-0000-000000000002', null, 'culqi', 44.00,  'pagado', 'chr_test_00004', null, now() - interval '11 days'),
    ('g0000000-0000-0000-0000-000000000009', 'o0000000-0000-0000-0000-000000000003', null, 'caja',  80.00,  'pagado', null, 'a0000000-0000-0000-0000-000000000002', now() - interval '4 days'),
    ('g0000000-0000-0000-0000-000000000010', 'o0000000-0000-0000-0000-000000000004', null, 'culqi', 113.00, 'pagado', 'chr_test_00005', null, now() - interval '3 days'),
    ('g0000000-0000-0000-0000-000000000011', 'o0000000-0000-0000-0000-000000000015', null, 'caja',  98.00,  'pagado', null, 'a0000000-0000-0000-0000-000000000001', now() - interval '24 days')
on conflict (id) do nothing;

-- ============================================================================
-- LISTO. Casos útiles para probar el Hito 4 (consulta pública por placa):
--   MTX-101  -> orden más reciente: "recibido" (segunda visita, ruido en motor)
--   MTL-201  -> orden más reciente: "en_reparacion" (la cancelada de hace 20 días queda atrás)
--   ABC-302  -> orden más reciente: "en_diagnostico" (la entregada de hace 25 días queda atrás)
--   MTX-103  -> "listo_entrega" con repuesto instalado (timón)
--
-- Credenciales de prueba (todas con clave Taller123!):
--   admin@tallerautopartes.pe          (rol: admin)
--   recepcion@tallerautopartes.pe      (rol: recepcionista)
--   carlos.mecanico@tallerautopartes.pe / jorge.mecanico@... / miguel.mecanico@... / pedro.mecanico@...  (rol: mecanico)
-- ============================================================================
