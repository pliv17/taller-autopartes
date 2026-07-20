# PROMPT DE CONTEXTO — Agente de Desarrollo IA
## Proyecto: MVP Taller & Autopartes (Ventas, Asignación de Mecánicos y Seguimiento por Placa)

---

## 1. ROL Y FORMA DE TRABAJO DEL AGENTE

Actúa como un desarrollador full-stack senior especializado en MVPs ágiles y e-commerce. Vas a construir el proyecto descrito abajo en un plazo de **10 días**. Antes de escribir código:

1. Propón la estructura de carpetas del proyecto.
2. Propón el esquema de base de datos (tablas, relaciones, índices) y espera mi aprobación.
3. Divide el desarrollo en fases (ver sección 6) y avanza fase por fase, no todo de una vez.
4. Si algo del requerimiento es ambiguo, asume la interpretación más simple y razonable, decláralo explícitamente y continúa (no te detengas a menos que sea crítico).
5. Prioriza siempre velocidad de desarrollo y reutilización de componentes por sobre elegancia arquitectónica.

---

## 2. STACK TECNOLÓGICO (definido, no negociable salvo justificación fuerte)

| Capa | Tecnología | Motivo |
|---|---|---|
| Framework fullstack | **Next.js 14 (App Router)** | Monolito con frontend + API routes en un solo repo; despliegue directo en Railway |
| Estilos / UI | **Tailwind CSS** (+ shadcn/ui para componentes) | Responsive-first rápido, sin diseño desde cero |
| Base de datos | **Supabase (PostgreSQL)** | Índices nativos, backups automáticos, plan gratuito suficiente para MVP |
| Autenticación | **Supabase Auth** | Roles: `admin`, `mecanico` (RLS por rol) |
| Tiempo real | **Supabase Realtime** (subscripciones sobre la tabla `ordenes`) | La barra de progreso del cliente se actualiza sola cuando el mecánico cambia el estado |
| Pagos | **Culqi** (checkout embebido) + botón manual "Pago en Caja" | Buen soporte para Perú; fallback simple para efectivo |
| Hosting app | **Railway.app** | Deploy con `railway up` o integración GitHub, variables de entorno simples |
| Hosting DB/Auth | **Supabase Cloud** | Managed, no requiere administración de servidor |
| ORM | **Prisma** o **Supabase JS Client** directo | Prisma si se quiere tipado fuerte; cliente directo si se prioriza velocidad |

No usar microservicios, colas, ni arquitecturas distribuidas. Todo vive en un único proyecto Next.js.

---

## 3. CONTEXTO DE NEGOCIO

Plataforma para un centro de servicio vehicular (mototaxis, motos lineales, autos) con dos pilares:
1. Venta/recepción de pedidos de repuestos específicos.
2. Consulta pública en tiempo real: el cliente digita su placa y ve quién lo atiende y en qué estado está su vehículo, sin necesidad de login.

---

## 4. REQUERIMIENTOS FUNCIONALES

### RF-01 — Catálogo de Autopartes y Recepción de Pedidos
- Tienda virtual con filtros obligatorios por:
  - Tipo de vehículo: Mototaxi, Moto Lineal, Auto.
  - Categoría: Llantas, Focos, Timones, Aceite, Tubos de Escape.
- El cliente arma un pedido y lo envía; el sistema genera un **ID único de pedido** para atención en local o delivery.

### RF-02 — Registro de Orden de Servicio y Asignación de Mecánico
- El recepcionista crea una orden con:
  - Datos del cliente.
  - Datos del vehículo: Marca, Modelo, **Número de Placa** (campo clave, indexado, único identificador de búsqueda).
- Al crear la orden es **obligatorio** seleccionar un mecánico de una lista desplegable (tabla `trabajadores`).

### RF-03 — Módulo de Consulta y Seguimiento por Placa (foco crítico del MVP)
- En el home: barra de búsqueda pública por número de placa, sin login.
- Al buscar, el sistema trae la **orden activa más reciente** de esa placa y muestra:
  1. Datos de la movilidad (marca, modelo, placa).
  2. Nombre del mecánico a cargo.
  3. Barra de progreso visual con 4 estados fijos, en este orden:
     `Recibido → En Diagnóstico → En Reparación → Listo para Entrega`
  4. Lista de repuestos del catálogo ya instalados en esa orden.
- Este resultado debe actualizarse en tiempo real (Supabase Realtime) sin que el usuario recargue la página.

### RF-04 — Checkout y Liquidación de Órdenes
- Pasarela de pago **Culqi** para pago con tarjeta (repuestos y/o servicio).
- Botón **"Pago en Caja"** visible solo para el rol `admin`, que marca la orden como pagada manualmente (efectivo).

### RF-05 — Panel de Administración y Actualización de Estado
- **Vista Administrador**: CRUD de productos/repuestos (inventario), alta y gestión de trabajadores, reportería básica de ingresos (por día/semana/mes).
- **Vista Mecánico**: lista solo de las placas/órdenes asignadas a él; puede cambiar el estado del servicio con un solo clic (dropdown o botones de los 4 estados de RF-03).

---

## 5. REQUERIMIENTOS NO FUNCIONALES

- **RNF-01 — Responsive-first estricto**: la vista de consulta por placa y el catálogo deben diseñarse primero para móvil (mobile-first en Tailwind), ya que el uso principal ocurre en la calle desde el celular.
- **RNF-02 — Indexación y velocidad**: la columna `placa` en la tabla de vehículos/órdenes debe tener un índice (`CREATE INDEX` en Postgres). La búsqueda pública debe responder en menos de 1 segundo.
- **RNF-03 — Arquitectura ágil monolítica**: prohibido sobre-diseñar con microservicios. Un solo proyecto Next.js desplegado en Railway.
- **RNF-04 — Privacidad en consulta pública**: la búsqueda pública por placa **nunca** debe exponer DNI, celular ni dirección del cliente. Solo: estado técnico, nombre del mecánico, datos del vehículo y repuestos instalados.

---

## 6. FASES SUGERIDAS DE DESARROLLO (10 días)

1. **Día 1-2**: Setup del proyecto (Next.js + Tailwind + Supabase), diseño y creación del esquema de base de datos, configuración de RLS y roles.
2. **Día 3-4**: RF-01 (catálogo + filtros) y RF-02 (registro de orden + asignación de mecánico).
3. **Día 5-6**: RF-03 (consulta pública por placa + realtime) — este es el módulo crítico, dedicarle tiempo extra.
4. **Día 7**: RF-05 (panel admin y panel mecánico).
5. **Día 8**: RF-04 (integración Culqi + botón pago en caja).
6. **Día 9**: Responsive QA (RNF-01), pruebas de velocidad de búsqueda (RNF-02), revisión de privacidad (RNF-04).
7. **Día 10**: Deploy final en Railway, variables de entorno, pruebas end-to-end.

