# Bitácora de uso de inteligencia artificial

## 1. Identificación

- Proyecto: Cafetería Fiores.
- Asignatura: Programación Back End (TI3041).
- Evaluación: Sumativa N°4.
- Herramienta de IA utilizada: ChatGPT.
- Modalidad: Desarrollo asistido mediante conversación.

## 2. Metodología de trabajo

Para esta evaluación se reutilizó el proyecto de Cafetería Fiores desarrollado anteriormente, adaptándolo a una arquitectura basada en Django REST Framework y React.

El desarrollo se realizó mediante una conversación guiada con ChatGPT, en lugar de utilizar únicamente prompts extensos e independientes.

La IA proporcionó instrucciones, propuestas de código, explicaciones y soluciones a los problemas encontrados durante el desarrollo.

Mi participación consistió en incorporar el código al proyecto, ejecutar los comandos, realizar las pruebas, comunicar los resultados, identificar problemas durante la ejecución y aplicar las correcciones correspondientes.

Se utilizó una metodología progresiva, completando y probando las funcionalidades antes de continuar con los siguientes requerimientos.

## 3. Registro de interacciones con la IA

Las siguientes interacciones se presentan como resúmenes del trabajo realizado, no como transcripciones literales de prompts.

### RF-01 — Configuración de Django REST Framework

**Solicitud y contexto:**

Adaptar el proyecto Django anterior para incorporar una API REST, manteniendo los modelos existentes.

**Respuesta de la IA:**

- Instalación y configuración de Django REST Framework.
- Configuración de CORS.
- Lectura de variables de entorno.
- Creación de rutas bajo el prefijo /api/.
- Paginación de diez registros.

**Resultado y revisión:**

Se incorporaron las configuraciones propuestas y se comprobó el funcionamiento mediante el servidor local y solicitudes desde Insomnia.

### RF-02 — Autenticación JWT

**Solicitud y contexto:**

Continuar con la autenticación de usuarios requerida por la evaluación.

**Respuesta de la IA:**

- Instalación de SimpleJWT.
- Configuración de tokens de acceso y renovación.
- Creación de endpoints de autenticación.
- Implementación del endpoint /api/me/.
- Configuración de permisos para usuarios autenticados.

**Resultado y revisión:**

Se aceptó la implementación y se realizaron pruebas de inicio de sesión, renovación de tokens, solicitudes sin autenticación e identificación del rol del usuario.

Se comprobó que las solicitudes protegidas sin credenciales válidas fueran rechazadas.

### RF-03 — API del catálogo

**Solicitud y contexto:**

Implementar las operaciones REST correspondientes a productos y categorías.

**Respuesta de la IA:**

- Creación de serializers.
- Implementación de ModelViewSet.
- Configuración de permisos según el rol.
- Búsqueda y filtros mediante parámetros.
- Validaciones de código, precio y stock.
- Manejo de errores al eliminar registros relacionados.

**Resultado y revisión:**

Se realizaron pruebas GET, POST, PATCH y DELETE mediante Insomnia.

Se comprobaron las restricciones del cliente y las operaciones permitidas para el encargado.

Durante la revisión se incorporó una validación explícita para evitar códigos de productos duplicados.

### RF-04 — API de pedidos

**Solicitud y contexto:**

Continuar con la implementación de las reglas de negocio relacionadas con los pedidos.

**Respuesta de la IA:**

- Serializers para pedidos y sus detalles.
- Validaciones de cantidades y horarios.
- Cálculo del precio y total del pedido.
- Descuento y recuperación de stock.
- Uso de transacciones atómicas.
- Control de acceso a pedidos propios.
- Cancelación y avance de estados.

**Resultado y revisión:**

Se realizaron pruebas con diferentes usuarios, cantidades, horarios y estados.

Se comprobó que un cliente no pudiera consultar pedidos pertenecientes a otro usuario.

También se verificó que un pedido inválido no descontara parcialmente el stock de los productos.

Durante la revisión se agregó una validación para impedir productos duplicados dentro de una misma solicitud.

### RF-05 — Autenticación y navegación en React

**Solicitud y contexto:**

Implementar un frontend independiente que consumiera la API de Django.

**Respuesta de la IA:**

- Creación del proyecto React mediante Vite.
- Configuración de Axios.
- Contexto de autenticación.
- Envío automático del token JWT.
- Renovación automática del token.
- Rutas protegidas y navegación según el rol.

**Resultado y revisión:**

Se comprobó el inicio y cierre de sesión, el acceso a rutas protegidas y la restricción de pantallas según el rol.

Se comprobó la renovación automática del token JWT
en producción modificando el token de acceso desde
Local Storage.

La API respondió con un código 401 y la aplicación
obtuvo automáticamente un nuevo token de acceso,
manteniendo la sesión iniciada.

### RF-06 — Funcionalidades de React

**Solicitud y contexto:**

Incorporar las pantallas necesarias para los clientes y el encargado.

**Respuesta de la IA:**

- Catálogo de productos.
- Búsqueda, filtros y paginación.
- Carrito de compras y contador de unidades.
- Confirmación y cancelación de pedidos.
- Historial de pedidos.
- Gestión de productos.
- Gestión de estados de pedidos.
- Estilos CSS.

**Resultado y revisión:**

Se realizaron pruebas utilizando la interfaz de React.

Durante las pruebas se observó que, al editar un producto, el formulario quedaba fuera de la zona visible de la pantalla.

Se solicitó mejorar este comportamiento y se incorporó desplazamiento automático hacia el formulario de edición.

También se mejoró la presentación de los pedidos para mostrar los nombres de los productos y clientes en lugar de únicamente sus identificadores.

### RF-07 — Despliegue en internet

**Solicitud y contexto:**

Publicar el backend y el frontend utilizando servicios gratuitos.

**Respuesta de la IA:**

- Reorganización del repositorio en backend y frontend.
- Configuración de Gunicorn y WhiteNoise.
- Preparación de PostgreSQL.
- Creación del script build.sh.
- Configuración de variables de entorno.
- Despliegue de Django en Render.
- Despliegue de React en Vercel.
- Configuración de CORS y rutas de React.

**Resultado y revisión:**

Se realizaron las configuraciones directamente en ambos servicios.

Durante el despliegue surgieron problemas relacionados con la instalación de Psycopg y el dominio permitido por Django.

Después de aplicar las correcciones, se comprobó el funcionamiento de la autenticación, catálogo, creación y cancelación de pedidos, gestión de productos y avance de estados desde la aplicación publicada.

## 4. Errores de la IA detectados y corregidos

### Error 01 — Validación incompleta del código de producto

**Problema:**

La propuesta inicial del serializer utilizaba una validación personalizada para comprobar el formato CAF-000, pero no incluía explícitamente la validación de unicidad al redefinir el campo.

**Consecuencia:**

Un código duplicado podía superar la validación del serializer y llegar a la restricción de la base de datos.

**Corrección:**

Se incorporó UniqueValidator utilizando los productos existentes como conjunto de consulta.

**Verificación:**

Se realizó una solicitud con un código duplicado y se comprobó que la API respondiera con un error HTTP 400.

**Origen de la detección:**

Revisión del código generado con asistencia de la IA.

### Error 02 — Productos duplicados dentro de un pedido

**Problema:**

La propuesta inicial para crear pedidos no contemplaba una validación explícita que impidiera enviar varias veces el mismo identificador de producto.

**Consecuencia:**

Esto podía entrar en conflicto con la restricción única existente entre pedido y producto.

**Corrección:**

Se agregó una validación para detectar identificadores repetidos antes de guardar el pedido.

**Verificación:**

La corrección se incorporó durante la revisión del código, antes de continuar con las pruebas generales de creación de pedidos.

**Origen de la detección:**

Revisión preventiva realizada con asistencia de la IA. No se afirma que el problema haya producido un fallo durante la ejecución.

### Error 03 — Dominio incorrecto en ALLOWED_HOSTS

**Problema:**

La IA propuso inicialmente el dominio cafeteria-fiores-api.onrender.com sin comprobar el dominio definitivo asignado por Render.

El servicio recibió un dominio con un sufijo adicional.

**Consecuencia:**

Los registros del servidor mostraron respuestas HTTP 400.

**Corrección:**

Se actualizó la variable ALLOWED_HOSTS con el dominio real:

cafeteria-fiores-api-876y.onrender.com

**Verificación:**

Después del nuevo despliegue desaparecieron los errores HTTP 400 observados y se comprobó el inicio de sesión mediante Insomnia.

**Origen de la detección:**

Revisión de los registros de Render compartidos durante la conversación.

### Error 04 — Instalación de Psycopg en Windows

**Problema:**

La IA indicó instalar Gunicorn, WhiteNoise y Psycopg mediante un único comando.

La instalación de psycopg[binary] falló en el entorno local debido a un problema de resolución de dependencias.

**Consecuencia:**

No se pudieron instalar las dependencias mediante el comando inicial.

**Corrección:**

Se instalaron Gunicorn y WhiteNoise por separado y se mantuvo SQLite para el desarrollo local.

Se declaró Psycopg en requirements.txt para que fuera instalado directamente en el entorno Linux de Render.

**Verificación:**

Los registros de construcción de Render confirmaron la instalación de Psycopg 3.3.9 y la ejecución correcta de las migraciones en PostgreSQL.

**Origen de la detección:**

Error de instalación obtenido al ejecutar el comando sugerido por la IA. La causa exacta de la incompatibilidad local no fue determinada.

### Error 05 — Comportamiento del formulario de edición

**Problema:**

La interfaz generada inicialmente permitía seleccionar un producto para editarlo, pero el formulario podía quedar fuera de la zona visible de la pantalla.

**Consecuencia:**

No era evidente para el usuario que el formulario había cambiado al modo de edición.

**Corrección:**

Se incorporó un mensaje de edición y desplazamiento automático hacia la parte superior de la página mediante window.scrollTo().

**Verificación:**

Se comprobó nuevamente la edición desde React y se confirmó el funcionamiento del cambio.

**Origen de la detección:**

Problema de usabilidad observado por el estudiante durante las pruebas.

## 5. Correcciones adicionales de seguridad y despliegue

Durante la preparación para producción se revisaron otros aspectos del proyecto:

- Se reemplazó la clave secreta de ejemplo por un valor genérico.
- Se generó una nueva SECRET_KEY en Render.
- Se desactivó DEBUG en producción.
- Se trasladaron las contraseñas iniciales de demostración a la variable DEMO_PASSWORD.
- Se modificó el script de datos para conservar los productos y contraseñas existentes.
- Se retiró la ejecución automática del script después de cargar los datos iniciales.
- Se restringieron las conexiones externas directas a PostgreSQL.
- Se comprobó que la aplicación continuara funcionando después de aplicar la restricción de red.

## 6. Ejemplos de consultas realizadas

Las siguientes preguntas corresponden a interacciones reales durante el desarrollo. Se conserva su redacción original.

**Consulta 1:**

> no hay errores pero porque añadir white noise en un lugar tan especifico y no solo siguiendo la linea de middleware?

La IA explicó el orden de ejecución de los middleware y la razón de ubicar WhiteNoise después de SecurityMiddleware.

**Consulta 2:**

> es algo raro que tenga dos http

La consulta se realizó durante la configuración de CORS. La IA explicó que los orígenes estaban separados por una coma y que Django los convertía en una lista mediante split(',').

**Consulta 3:**

> puse el precio 2.500 pero dice que ingrese un numero entero valido

La IA explicó que el formulario esperaba un número entero sin separador de miles. Se ingresó 2500 y se comprobó el funcionamiento.

**Consulta 4:**

> puede ser simplemente la misma que usamos prueba2026 no=

La IA recomendó no reutilizar la contraseña anterior, debido a que aparecía en el historial del repositorio y la aplicación estaba siendo publicada en internet.

Se configuró una contraseña de demostración diferente.

## 7. Control de versiones

Se utilizó Git y GitHub para registrar el avance del proyecto.

Los commits de las nuevas funcionalidades fueron identificados mediante la etiqueta [IA], debido a que el desarrollo contó con asistencia de ChatGPT.

El historial permite identificar las implementaciones, correcciones y configuraciones realizadas durante el proyecto.

## 8. Reflexión sobre el uso de IA

El uso de inteligencia artificial permitió avanzar en tecnologías que todavía estoy aprendiendo, especialmente Django REST Framework, JWT, React y el despliegue de aplicaciones en internet.

Una parte importante del código fue generada por ChatGPT. Mi participación se concentró en incorporar las propuestas, realizar pruebas, comunicar errores y aplicar correcciones.

Durante el desarrollo pude observar que el código generado por IA no siempre está completo ni funciona correctamente en todos los entornos. Por esta razón fue necesario comprobar sus resultados y realizar modificaciones.

Reconozco que completar una aplicación con asistencia de IA no equivale a dominar de manera autónoma todas las tecnologías utilizadas.

Debo continuar practicando la comprensión del código, la resolución de problemas y la modificación de funcionalidades sin depender completamente de las instrucciones de la herramienta.

La responsabilidad sobre el código entregado y su explicación durante la defensa corresponde al estudiante.