## BITÁCORA DE DESPLIEGUE DE SISTEMA

Proyecto: Taller & Autopartes

Versión: 1.0 (MVP)

Fecha: 21/07/2026

Repositorio: https://github.com/pliv17/taller-autopartes

## 1. INFORMACIÓN GENERAL DEL PROYECTO

| Nombre del Sistema | Taller & Autopartes |
| --- | --- |
| Objetivo del Proyecto | Proveer una plataforma web para administrar órdenes de servicio, gestionar repuestos y ofrecer seguimiento de vehículos en taller con roles diferenciados para administrador, recepcionista y mecánico. |
| Stack Tecnológico | Next.js 14.2, React 18, TypeScript, Tailwind CSS, Supabase PostgreSQL, Vercel |
| Despliegue | Vercel conectado a GitHub |
| Repositorio Código | https://github.com/pliv17/taller-autopartes |
| Responsable del Despliegue | pliv17 (conexión de GitHub a Vercel) |

## 2. CONTROL DEL ENTORNO DE ALOJAMIENTO (CLOUD PRODUCTION)

| Servidor / Hosting Web | Vercel (Despliegue automatizado desde repositorio GitHub) |
| --- | --- |
| Servicio de Base de Datos | Supabase (PostgreSQL administrado) |
| Ruta Pública (URL) | https://taller-autopartes.vercel.app |

### Variables de entorno registradas

- NEXT_PUBLIC_SUPABASE_URL: https://xvrrbhilhjujfjebycww.supabase.co
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: sb_publishable__81lz8m0ZQcpMpo-g1P8QQ_km_dzl4A

> Nota: la clave publishable de Supabase no es secreta para el cliente, pero el proyecto debe seguir usando variables de entorno para otras credenciales sensibles.

## 3. REGISTRO DE CONFIGURACIONES Y DESPLIEGUE (PASO A PASO)

| Fecha / Hora | Actividad | Descripción Técnica / Comandos Realizados | Estado |
| --- | --- | --- | --- |
| 21/07/2026 | Conexión de repositorio | Conexión del repositorio GitHub `https://github.com/pliv17/taller-autopartes` a Vercel. Configuración inicial del proyecto en la plataforma. | Completado |
| 21/07/2026 | Configuración de entorno | Definición de variables de entorno en Vercel para Supabase. Se agregó `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. | Completado |
| 21/07/2026 | Build inicial | Vercel detectó el proyecto Next.js y ejecutó `npm install` seguido de `npm run build`. Build completada con éxito. | Completado |
| 21/07/2026 | Publicación | Se desplegó la aplicación en producción en Vercel y se verificó la carga de la página principal. | Completado |

## 4. EVIDENCIA DE PRUEBAS DE FUNCIONAMIENTO EN PRODUCCIÓN

- Prueba del rol público: Al ingresar a la URL `https://taller-autopartes.vercel.app`, se carga la página principal con el formulario de búsqueda por placa y el acceso al catálogo.
- Prueba del rol recepcionista: El flujo de login en `/login` permite acceder al panel interno en caso de credenciales válidas.
- Prueba del rol mecánico: La ruta `/mecanico` está protegida y debe ser accedida solo tras iniciar sesión como mecánico.
- Prueba del rol administrador: La ruta `/admin` está protegida para administradores y muestra los paneles de productos, trabajadores, reportes y liquidaciones.

## 5. OBSERVACIONES

- El proyecto usa Supabase para autenticación y datos. La aplicación Next.js consume `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` desde el entorno.
- El despliegue se realiza con Vercel, por lo que los cambios en GitHub se reflejan automáticamente según la configuración de la plataforma.
- No se registraron credenciales administrativas concretas en este documento por razones de seguridad.
