# IPC Platform

Plataforma del Instituto Privado Celendín (IPC). Es un monorepo pnpm con tres partes:

- `frontend/`: sitio público (React + Vite). Lee el contenido publicado desde la API.
- `admin/`: panel administrativo en `/admin/` (React + Vite). Tiene login con contraseña y MFA (TOTP), cuentas por rol (una sola Administración; Admisión y Eventos), eventos, consultas, convocatorias, contenido, carreras, documentos PDF, medios y auditoría.
- `backend/`: API en `/api/v1` (Hono + Prisma 7 + PostgreSQL + Zod).

## Requisitos

- Node 22 o superior y pnpm 12.
- PostgreSQL local para desarrollo y pruebas.
- `admin/` usa fuentes, logo e imágenes de `frontend/` (ver `admin/vite.config.js`). Para compilar el panel, también en CI o Docker, hace falta el monorepo completo, no solo la carpeta `admin/`.

## Iniciar en desarrollo

~~~sh
pnpm install --ignore-scripts
cp backend/.env.example backend/.env   # completar DATABASE_URL, JWT_SECRET y MFA_ENCRYPTION_KEY
pnpm auth:key && pnpm mfa:key          # generan las claves
pnpm db:deploy && pnpm db:generate     # aplica migraciones y genera el cliente Prisma
pnpm admin:bootstrap                   # crea la única cuenta de Administración
pnpm dev                               # backend :3000, sitio :5173 y panel :5174/admin/
~~~

`Ctrl+C` detiene los tres. Tras actualizar el repositorio, vuelve a ejecutar `pnpm db:deploy` y `pnpm db:generate` si hay migraciones nuevas.

## Comandos principales

- `pnpm lint`: ESLint en las tres partes.
- `pnpm test:backend`: pruebas con PostgreSQL real, solo sobre la base `ipc_backend_auth_test`.
- `pnpm test:admin` y `pnpm test:frontend`: pruebas de Node sin navegador.
- `pnpm build`: compila el sitio y el panel.
- `GET /api/v1/health`: sonda de disponibilidad (comprueba PostgreSQL).

Lista completa en [docs/SCRIPTS.md](docs/SCRIPTS.md).

## Documentación

- [Configuración del backend y variables de entorno](docs/backend/configuration.md)
- [Autenticación, MFA y Bruno](docs/backend/authentication.md) (colección en `backend/bruno/`, entorno `environments/local.example.bru` con `baseUrl`)
- [Historial de cambios del backend y el panel](docs/BACKEND_ADMIN.md)
- [Auditoría y lista de pendientes](docs/AUDITORIA_IPC_PLATFORM.md)
- [Estado del frontend](docs/ESTADO_PROYECTO.md)

## Producción

Ejecuta `pnpm db:deploy` antes de arrancar con `NODE_ENV=production`, `ADMIN_ORIGIN=https://…`, `HOST` y `TRUST_PROXY`. Monta `MEDIA_DIRECTORY` y `DOCUMENT_DIRECTORY` en almacenamiento persistente con copias de seguridad. Lo que falta para publicar está en el Bloque 3 de la auditoría.
