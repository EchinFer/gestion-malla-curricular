# Software de Gestión de Malla Curricular

Sistema cliente-servidor web local: **Node.js (Express) + React (Vite) + PostgreSQL**.
El sistema incluye Login/Usuarios, Carreras, Materias, Gestión de Mallas y Consulta de Mallas, con menú principal y manual contextual con **F1**.

## Requisitos (una sola vez)
1. **Node.js 18 o superior** — https://nodejs.org
2. **PostgreSQL 13 o superior** instalado y con el servicio activo (incluye la extensión `pgcrypto`, que viene en la instalación estándar).
3. Conexión a internet solo la primera vez (para descargar dependencias).

## Ejecutar sin abrir ningún IDE
- **Windows:** doble clic en `iniciar_sistema.bat`
- **Linux / macOS:** `./iniciar_sistema.sh` (si hace falta: `chmod +x iniciar_sistema.sh`)

El lanzador: crea `backend/.env` si falta, instala dependencias si faltan, compila el frontend la primera vez, **crea la base de datos y carga `database/database.sql` si está vacía**, levanta el servidor y abre el navegador en http://localhost:3000. Para detener el sistema, cierre la ventana de consola (o Ctrl+C).

### Configuración de la base de datos
Edite `backend/.env` (se genera copiando `.env.example`). Por defecto: usuario `postgres`, contraseña `postgres`, base `malla_curricular`. **Ajuste `DB_PASSWORD` a la contraseña que definió al instalar PostgreSQL.** Si prefiere crear la BD a mano: `psql -U postgres -f database/database.sql` sobre una base vacía.

## Usuarios de prueba
| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | Administrador (todo, incluido Usuarios) |
| `coordinador` | `coord123` | Coordinador (ABM de Carreras, Materias y Mallas) |
| `consulta` | `consulta123` | Consulta (solo lectura) |

## Estructura
```
malla-curricular/
├── iniciar_sistema.bat / .sh
├── README.md
├── database/database.sql          # tablas, restricciones y datos semilla
├── backend/
│   ├── .env.example, package.json
│   └── src/
│       ├── server.js              # Express + sirve el frontend compilado
│       ├── config/                # db.js (pool), initDb.js (crea BD y carga SQL)
│       ├── middlewares/           # auth (JWT, roles), errorHandler
│       └── modules/
│           ├── crud.js            # fábrica de controladores/rutas CRUD
│           ├── auth/  usuarios/  carreras/  materias/
│           └── mallas/            # gestión de planes, semestres y correlatividades
└── frontend/
    ├── index.html, vite.config.js, package.json
    └── src/
        ├── main.jsx, App.jsx, api.js, context.jsx, styles.css
        ├── manuals.js             # manuales de usuario por pantalla (F1)
        ├── components/            # CrudPage.jsx (ABM genérico), HelpLayer.jsx (F1)
        └── pages/                 # pantallas de acceso, menú y gestión
```

## API REST (prefijo `/api`, JWT en `Authorization: Bearer …`)
- `POST /auth/login`, `GET /auth/me`
- `/usuarios` (solo administrador), `/carreras`, `/materias`: `GET ?q=&estado=…`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`
  (escritura de carreras/materias: administrador y coordinador)
- `/mallas`: `GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`
  (administrador y coordinador). El alta y la edición guardan el plan completo
  junto con sus materias y correlatividades.
- `GET /mallas/consulta` y `GET /mallas/consulta/:id`: consulta de planes y su detalle por semestre para los tres roles autenticados.

## Notas
- Si cambia el código del frontend, borre la carpeta `frontend/dist` para que el lanzador lo recompile. Para desarrollo: `npm run dev` en `frontend/` (proxy a :3000).
- Cambie `JWT_SECRET` y las contraseñas de prueba antes de un uso real.
- El puerto por defecto es 3000 (variable `PORT`).

## Demo web en Vercel

1. Cree una base PostgreSQL **vacía y exclusiva para la demo**, con soporte para `pgcrypto`.
2. Desde la raíz del repo, ejecute `npm install`. En PowerShell, defina
   `$env:DATABASE_URL` con la URL de la base y `$env:DEMO_ADMIN_PASSWORD` con una
   contraseña nueva de al menos 12 caracteres. Ejecute `npm run db:setup` una vez.
   El script conserva el catálogo de ejemplo y deja únicamente la cuenta `admin`
   con la contraseña nueva. Comparta esa contraseña solo con el equipo.
3. Importe este repositorio en Vercel. Use la raíz del repositorio como Root
   Directory y deje que `vercel.json` defina el build y las rutas.
4. Configure `DATABASE_URL` y `JWT_SECRET` en Vercel antes de desplegar.
   Use el endpoint con pool del proveedor para la API si está disponible y
   un valor aleatorio de al menos 32 caracteres para `JWT_SECRET`.
   `DEMO_ADMIN_PASSWORD` solo se usa al inicializar la base.
5. Verifique el login, la recarga directa de `/carreras` y las operaciones
   de alta, consulta, edición y eliminación en los tres módulos.

El lanzador local sigue usando `backend/.env` y PostgreSQL local.
