# Cafetería Fiores

Proyecto desarrollado para la Evaluación Sumativa 04
de Back End en INACAP.

El sistema permite consultar productos, realizar pedidos
para retiro, gestionar el catálogo y administrar los
estados de los pedidos.

El proyecto reutiliza la aplicación Django de la evaluación
anterior, adaptándola a una arquitectura con una API REST
y un frontend independiente desarrollado en React.

## Aplicación publicada

- Frontend:
  https://cafeteria-fiores-nine.vercel.app

- Backend API:
  https://cafeteria-fiores-api-876y.onrender.com/api/

- Repositorio:
  https://github.com/Woskrex/cafeteria_fiores

## Tecnologías utilizadas

### Backend

- Python 3.12.3
- Django
- Django REST Framework
- Simple JWT
- Django CORS Headers
- Gunicorn
- WhiteNoise
- Psycopg
- python-dotenv

### Frontend

- React
- Vite
- Axios
- React Router DOM
- HTML y CSS

### Base de datos

- SQLite para desarrollo local.
- PostgreSQL para producción.

### Herramientas y despliegue

- Git y GitHub.
- Insomnia para pruebas de la API.
- Render para el backend y PostgreSQL.
- Vercel para el frontend.

## Arquitectura del proyecto

```text
cafeteria_fiores/
├── backend/
│   ├── cafeteria/
│   ├── pedidos/
│   ├── manage.py
│   ├── requirements.txt
│   ├── seed_rf01.py
│   ├── build.sh
│   └── .env.example
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vercel.json
├── .gitignore
├── README.md
└── BITACORA_IA.md
```

React realiza solicitudes HTTP a Django REST Framework
mediante Axios. Django procesa las solicitudes, valida
los datos y consulta la base de datos.

La autenticación se realiza mediante tokens JWT.

## Instalación local en Windows

### 1. Clonar el repositorio

```powershell
git clone https://github.com/Woskrex/cafeteria_fiores.git
cd cafeteria_fiores
```

### 2. Crear y activar el entorno virtual

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 3. Instalar las dependencias del backend

```powershell
cd backend
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

Si Psycopg presenta problemas de instalación en Windows,
se puede utilizar SQLite e instalar las dependencias
restantes sin Psycopg. Este paquete es necesario para
la conexión con PostgreSQL en producción.

Como alternativa, ejecutar:

```powershell
Get-Content requirements.txt | Where-Object { $_ -notmatch '^psycopg' } | Set-Content requirements-local.txt
python -m pip install -r requirements-local.txt
```

Esta alternativa permite utilizar SQLite en Windows
sin instalar el controlador de PostgreSQL.

### 4. Configurar las variables de entorno

Crear el archivo .env:

```powershell
Copy-Item .env.example .env
```

Configurar las siguientes variables:

```dotenv
SECRET_KEY=replace-with-your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173
DEMO_PASSWORD=replace-with-your-demo-password
```

Reemplazar los valores de ejemplo por claves propias.

DATABASE_URL es opcional en desarrollo local.
Si no se configura, se utiliza SQLite.

### 5. Ejecutar las migraciones

```powershell
python manage.py migrate
```

### 6. Crear los datos de prueba

```powershell
python seed_rf01.py
```

El script crea cuatro categorías, veinte productos
y tres usuarios de demostración.

Los productos y usuarios existentes conservan sus datos
y contraseñas al ejecutar nuevamente el script.

El script también genera el fixture
pedidos/fixtures/datos_prueba.json.

### 7. Iniciar Django

```powershell
python manage.py check
python manage.py runserver
```

API local:

http://127.0.0.1:8000/api/

### 8. Iniciar React

Abrir una segunda terminal desde la raíz del proyecto.

```powershell
cd frontend
npm install
npm run dev
```

Frontend local:

http://localhost:5173

## Usuarios de demostración

| Usuario | Rol |
| --- | --- |
| cliente1 | Cliente |
| cliente2 | Cliente |
| encargado | Encargado |
| barista_prueba | Barista |

La contraseña inicial de estos usuarios se configura
mediante la variable de entorno DEMO_PASSWORD.
El barista es personal (`is_staff=True`) y pertenece
al grupo de Django `barista`; puede consultar productos
y gestionar pedidos del día, pero no modificar el catálogo.

Las credenciales del sistema publicado se entregan
al docente de manera privada.

## Endpoints principales de la API

| Método | Endpoint | Función |
| --- | --- | --- |
| POST | /api/auth/login/ | Obtener tokens JWT |
| POST | /api/auth/refresh/ | Renovar token de acceso |
| GET | /api/me/ | Consultar usuario y rol |
| GET | /api/categorias/ | Listar categorías |
| POST | /api/categorias/ | Crear categoría |
| PATCH | /api/categorias/{id}/ | Editar categoría |
| DELETE | /api/categorias/{id}/ | Eliminar categoría |
| GET | /api/productos/ | Listar productos |
| POST | /api/productos/ | Crear producto |
| PATCH | /api/productos/{id}/ | Editar producto |
| DELETE | /api/productos/{id}/ | Eliminar producto |
| GET | /api/pedidos/ | Consultar pedidos |
| POST | /api/pedidos/ | Crear pedido |
| POST | /api/pedidos/{id}/cancelar/ | Cancelar pedido |
| POST | /api/pedidos/{id}/avanzar/ | Avanzar estado |

Los endpoints protegidos requieren autenticación JWT.

La creación, edición y eliminación de productos y
categorías está restringida al encargado. El barista
puede consultar el catálogo y gestionar los pedidos del día.

## Funcionalidades implementadas

### RF-01: Configuración de la API REST

- Django REST Framework.
- Configuración de CORS.
- Variables de entorno.
- Paginación de diez registros.

### RF-02: Autenticación JWT

- Inicio de sesión.
- Tokens de acceso y renovación.
- Identificación del usuario.
- Control de acceso según roles.

### RF-03: API del catálogo

- Gestión de productos y categorías.
- Búsqueda por nombre y código.
- Filtros por categoría y disponibilidad.
- Validación de códigos, precios y stock.
- Protección de registros relacionados.

### RF-04: API de pedidos

- Creación de pedidos y cálculo de totales.
- Validación de horarios de retiro.
- Validación de cantidades y stock.
- Transacciones atómicas.
- Cancelación y recuperación de stock.
- Control de acceso según usuario y rol.
- Avance de estados del pedido.

### RF-05: Autenticación y navegación en React

- Inicio y cierre de sesión.
- Contexto de autenticación.
- Almacenamiento y renovación de tokens.
- Rutas protegidas.
- Navegación según el rol del usuario.

### RF-06: Funcionalidades de React

- Catálogo con búsqueda, filtros y paginación.
- Carrito de compras.
- Confirmación de pedidos.
- Historial y cancelación de pedidos.
- Gestión de productos para el encargado.
- Consulta del catálogo y gestión de pedidos del día para baristas.
- Gestión y filtrado de pedidos del día.
- Avance de estados.

### RF-07: Despliegue

- Backend publicado en Render.
- Frontend publicado en Vercel.
- Base de datos PostgreSQL.
- Comunicación mediante HTTPS.
- Configuración de CORS.
- Variables de entorno privadas.
- Restricción del acceso externo a PostgreSQL.

### RF-08: Defensa individual

Pendiente de evaluación por el docente.

## Pruebas realizadas

Se realizaron pruebas mediante Insomnia y desde
la interfaz de React, tanto en desarrollo local
como en la aplicación publicada.

Entre las pruebas realizadas se incluyen:

- Autenticación correcta e incorrecta.
- Acceso restringido según roles.
- Consulta y paginación de productos.
- Validación de stock y cantidades.
- Validación de horarios de retiro.
- Creación y cancelación de pedidos.
- Recuperación de stock al cancelar.
- Creación, edición y eliminación de productos.
- Avance de estados de pedidos.
- Protección de registros relacionados.
- Reversión de operaciones ante errores.

## Uso de inteligencia artificial

Se utilizó ChatGPT como herramienta de asistencia
durante el desarrollo, revisión, depuración y
despliegue del proyecto.

Los cambios se registraron mediante commits
identificados con la etiqueta [IA].

Las interacciones, errores detectados y correcciones
se documentan en:

[BITACORA_IA.md](BITACORA_IA.md)

## Consideraciones de seguridad y alojamiento

- El archivo .env no se incluye en GitHub.
- La base de datos local no se incluye en GitHub.
- Las claves de producción se configuran en Render.
- DEBUG está desactivado en producción.
- PostgreSQL utiliza la conexión interna de Render.
- Las credenciales de demostración no deben utilizarse
  en sistemas reales.
- Los tokens JWT se almacenan en localStorage en
  esta implementación académica.
- El plan gratuito de Render puede suspender el
  servidor durante períodos de inactividad.
- La base de datos gratuita de Render tiene una
  duración limitada de 30 días.
- Antes de utilizar el sistema comercialmente,
  se requiere una revisión adicional de seguridad.

## Estado del proyecto

Aplicación implementada y desplegada para
demostración académica.