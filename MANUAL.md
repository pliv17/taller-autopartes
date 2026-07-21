# MANUAL DE USUARIO

Sistema Taller & Autopartes

Versión: 1.0 (MVP)

URL de acceso público: https://taller-autopartes.vercel.app

## 1. INTRODUCCIÓN

Bienvenido a Taller & Autopartes. Esta plataforma está diseñada para manejar la atención de órdenes de servicio, la gestión de repuestos y el seguimiento de vehículos en taller.

El sistema cuenta con cuatro tipos de acceso:
- Público (clientes y visitantes)
- Recepcionista
- Mecánico
- Administrador

Identifique su rol a continuación para aprender a usar la plataforma.

## 2. ACCESO PÚBLICO (CLIENTE / VISITANTE)

El acceso público permite consultar el estado de una orden de servicio y revisar el catálogo de repuestos sin necesidad de iniciar sesión.

### 2.1. Consultar el estado por placa

- 1. Abra su navegador web.
- 2. Ingrese a la dirección pública: https://taller-autopartes.vercel.app
- 3. En la página principal, encontrará un formulario para buscar por placa.
- 4. Ingrese la placa del vehículo y el sistema mostrará el estado de la orden en tiempo real.

### 2.2. Ver el catálogo de repuestos

- 1. Desde la página principal, haga clic en el botón "Ver catálogo de repuestos".
- 2. En el catálogo, seleccione el tipo de vehículo y la categoría de repuesto.
- 3. El sistema mostrará los productos disponibles para esa combinación.
- 4. Agregue los repuestos deseados al carrito.
- 5. Complete el pedido indicando si la entrega es local o delivery.
- 6. Finalice su pedido y, si lo desea, pague con tarjeta mediante Culqi o deje el pago pendiente para después.

## 3. RECEPCIONISTA

El rol de recepcionista está diseñado para registrar nuevas órdenes de servicio y asignarlas a mecánicos activos.

### 3.1. Iniciar sesión

- 1. Ingrese a https://taller-autopartes.vercel.app/login.
- 2. Ingrese su correo y contraseña proporcionados por el administrador.
- 3. Haga clic en "Ingresar".
- 4. Si sus credenciales son válidas y su cuenta está activa, accederá al panel interno.

### 3.2. Registrar una nueva orden de servicio

- 1. En el panel interno, el sistema mostrará la página para crearOrdenServicio.
- 2. Complete el formulario con los datos del cliente:
  - Nombre completo
  - DNI (opcional)
  - Teléfono (opcional)
  - Dirección (opcional)
- 3. Complete los datos del vehículo:
  - Placa
  - Marca
  - Modelo
  - Tipo de vehículo (mototaxi, moto lineal, auto)
- 4. Seleccione un mecánico activo para asignar la orden.
- 5. Agregue observaciones si es necesario.
- 6. Haga clic en "Guardar orden".

### 3.3. Comportamiento esperado

- Si la placa ya existe en la base de datos, el sistema reutiliza el vehículo existente y actualiza sus datos.
- El recepcionista puede asignar solo mecánicos activos.
- Si no hay mecánicos visibles, puede ser necesario que un administrador ejecute la migración de Supabase o inicie sesión como admin.

## 4. MECÁNICO

El rol de mecánico permite ver las órdenes asignadas y actualizar su estado.

### 4.1. Iniciar sesión

- 1. Ingrese a https://taller-autopartes.vercel.app/login.
- 2. Ingrese su correo y contraseña.
- 3. Haga clic en "Ingresar".
- 4. Será redirigido a su panel de mecánico en https://taller-autopartes.vercel.app/mecanico.

### 4.2. Ver órdenes asignadas

- 1. En la página de mecánico, verá una lista de órdenes que están asignadas a usted y que no han finalizado.
- 2. Cada tarjeta muestra:
  - Placa del vehículo
  - Marca y modelo
  - Estado actual
  - Observaciones

### 4.3. Actualizar el estado de una orden

- 1. Seleccione la orden que desea actualizar.
- 2. Elija el nuevo estado de la lista de estados disponibles.
- 3. El sistema actualizará el estado y refrescará la vista.
- 4. Solo el mecánico asignado puede cambiar el estado de la orden.

## 5. ADMINISTRADOR

El administrador controla el catálogo de productos, la gestión de trabajadores, los reportes de ingreso y las liquidaciones.

### 5.1. Iniciar sesión

- 1. Ingrese a https://taller-autopartes.vercel.app/login.
- 2. Use su usuario y contraseña de administrador.
- 3. Al ingresar, puede acceder al panel admin en https://taller-autopartes.vercel.app/admin.

### 5.2. Gestionar productos

- 1. Desde el menú de administración, haga clic en "Productos".
- 2. En esta pantalla puede:
  - Ver el inventario completo de repuestos.
  - Filtrar solo productos activos.
  - Crear un nuevo producto.
  - Editar un producto existente.
  - Desactivar un producto para que no aparezca en el catálogo público.
  - Restaurar un producto desactivado.

### 5.3. Gestionar trabajadores

- 1. Desde el menú de administración, haga clic en "Trabajadores".
- 2. En esta pantalla puede:
  - Ver la lista de usuarios de staff registrados en el sistema.
  - Editar el nombre, teléfono y rol de un trabajador.
  - Cambiar el rol a Admin, Recepcionista o Mecánico.
  - Activar o desactivar una cuenta.

> Nota: los usuarios se registran en Supabase Auth; esta interfaz permite editar sus perfiles y el estado activo, pero no crear nuevas cuentas directamente.

### 5.4. Ver reportes de ingresos

- 1. En el menú de administración, haga clic en "Reportes".
- 2. Aquí verá gráficos de ingresos agrupados por día, semana y mes.
- 3. Los datos se basan en pagos confirmados de pedidos y órdenes de servicio.

### 5.5. Liquidaciones y pagos pendientes

- 1. En el menú de administración, haga clic en "Liquidaciones".
- 2. Esta pantalla muestra:
  - Pedidos pendientes de pago.
  - Órdenes de servicio pendientes de pago.
  - El total pendiente acumulado.
- 3. Desde aquí, el administrador puede registrar pagos en caja para pedidos u órdenes de servicio.

## 6. RESOLUCIÓN DE PROBLEMAS FRECUENTES (FAQ)

### ¿Por qué la página demora en cargar al primer intento?

El sistema está desplegado en Vercel y puede tomar unos segundos en despertar si no ha recibido visitas recientemente. Espere un momento adicional y vuelva a cargar.

### Olvidé mi contraseña, ¿qué hago?

La plataforma no tiene un mecanismo automático público de recuperación de contraseña. Debe comunicarse con el administrador del taller para que restablezca su acceso desde la consola de administración.

### ¿Puedo usar el catálogo sin iniciar sesión?

Sí, el catálogo y la búsqueda por placa son accesibles públicamente.

### ¿Puedo registrar un nuevo trabajador desde esta interfaz?

No. La creación de cuentas de personal se realiza desde Supabase Auth o desde la administración del servidor. Esta interfaz permite editar roles y activar/desactivar trabajadores existentes.

### ¿Qué hacer si no veo mecánicos para asignar?

Asegúrese de que existan mecánicos activos en el sistema. Si la lista aparece vacía, un administrador debe verificar los registros de usuarios y la visibilidad en Supabase.

## 7. ANEXOS

### Roles y funciones principales

- Público / Cliente
  - Consultar el estado de vehículo por placa.
  - Ver y filtrar el catálogo de repuestos.
  - Realizar pedidos de repuestos.

- Recepcionista
  - Iniciar sesión en el panel interno.
  - Registrar nuevas órdenes de servicio.
  - Asignar órdenes a mecánicos activos.

- Mecánico
  - Iniciar sesión en el área de mecánico.
  - Ver sus órdenes de servicio asignadas.
  - Actualizar el estado de cada orden.

- Administrador
  - Gestionar productos y catálogo.
  - Gestionar trabajadores (editar roles, activar/desactivar).
  - Consultar reportes de ingresos.
  - Controlar liquidaciones y pagos pendientes.
