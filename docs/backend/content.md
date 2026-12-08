# Contenido institucional (`/api/v1/content` y `/api/v1/admin/content`)

Contrato vigente de la **Etapa 1** del módulo de contenido institucional editable: motor versionado por bloque con borrador separado, vista previa, historial inmutable y restauración creando nueva revisión.

## Permisos y seguridad

- **Lectura pública** (`GET /api/v1/content`, `GET /api/v1/content/:key`): sin sesión; devuelve únicamente bloques con publicación confirmada (`publishedData != null`). Nunca expone borradores, historial, autores ni identificadores internos. Cabecera `Cache-Control: no-store`.
- **Gestión administrativa** (`/api/v1/admin/content/*`): exclusiva para el rol **`admin`** (`admissions` y `events` reciben `403 FORBIDDEN`).
- Todas las operaciones administrativas exigen `X-IPC-Client: admin`, `Authorization: Bearer <jwt>` y respuestas `no-store`; las escrituras (`PATCH`, `POST`) exigen además `X-CSRF-Token` y cuerpo JSON acotado a `64 KiB`.
- **Sin JSON libre ni HTML**: cada `key` del catálogo tiene un esquema Zod `.strict()` dedicado en `backend/src/modules/content/contentSchema.js`; las URLs externas exigen protocolo `https://`.
- **Concurrencia optimista**: toda mutación requiere `version` (0 al escribir un bloque por primera vez; entero vigente después) y bloquea la fila con `FOR UPDATE`, respondiendo `409 CONTENT_CONFLICT` ante escrituras simultáneas o versiones obsoletas.
- **Protección de medios**: cualquier imagen local `/api/v1/media/<uuid>` referenciada en un borrador (`draftMediaIds`), en una versión publicada (`publishedMediaIds`) o en cualquier revisión histórica restaurable (`content_revisions.mediaIds`) queda protegida frente a la limpieza automática de huérfanos en `imageMaintenanceRepository.js`. La lectura pública en `imageRepository.isPublished` solo la habilita si aparece en `publishedMediaIds`.

## Modelo de datos

Migración: `20261119153339_add_institutional_content`.

- `content_blocks`: `id` (UUID), `key` (único), `draftData` (JSONB), `publishedData` (JSONB nullable), `publishedVersion`, `hasDraftChanges`, `draftMediaIds`, `publishedMediaIds`, `version`, `publishedAt`, `publishedById`, `publishedByName`, `updatedById`, `updatedByName`, `createdAt`, `updatedAt`.
- `content_revisions`: `id` (UUID), `blockId` (FK cascada), `revisionNumber` (único por `blockId`), `data` (JSONB), `mediaIds`, `summary` (máx. 300), `restoredFromRevision` (nullable), `actorId`, `actorName`, `createdAt`.

## Catálogo de bloques implementado (Etapas 1 y 2 + bloques con fotos — 15 bloques)

| Clave (`key`) | Sección | Contenido administrado | Consumidores públicos |
| --- | --- | --- | --- |
| `site.contact` | `general` | Dirección, Google Maps, horarios, turnos, teléfono, WhatsApp, correo, URL Q10 y redes sociales | Encabezado, pie de página y botones flotantes (`SocialsFloatings`) |
| `privacy.policy` | `general` | Título, aviso superior opcional (borrador/vigente) y 1–12 secciones legales | `PrivacyPage` (`/privacy`) |
| `admissions.fees` | `admissions` | Títulos, moneda, 1–6 conceptos de costo y nota al pie | `AdmissionsHero` (`/admissions`) y `HomeAdmissions` (`/`) |
| `home.stats` | `home` | 3 indicadores numéricos con prefijo (`+`/vacío), sufijo y descripción | `ImageStack` (`/`) y `StudentLifeStats` (`/student-life`) |
| `admissions.process` | `admissions` | 1–10 requisitos, 1–6 pasos, modalidad y 1–4 turnos | `AdmissionsProcess` (`/admissions`) |
| `about.identity` | `about` | Misión, visión, introducción y 1–8 valores institucionales | `MissionAndVission` y `OurValues` (`/about-us`) |
| `about.timeline` | `about` | Introducción y 1–6 hitos históricos con ícono permitido | `OurBeginning` (`/about-us`) |
| `about.team` | `about` | Introducción y 1–24 integrantes con foto (`/api/v1/media/:id` o `https://`), cargo, reseña y hasta 10 asignaturas | `OurTeam` (`/about-us`) |
| `home.agreements` | `home` | 1–12 convenios institucionales con título, descripción e ícono permitido | `Agreements` (`/`) |
| `alumni.stats` | `alumni` | 1–6 indicadores de titulación, empleabilidad y empresas aliadas | `StatisticsGradautes` (`/alumni`) |
| `alumni.graduates` | `alumni` | Introducción y 1–20 egresados destacados con promoción y foto (`/api/v1/media/:id` o `https://`) | `FeaturedGraduatesSection` (`/alumni`) |
| `studentLife.wellbeing` | `studentLife` | Título, introducción y 1–9 pilares de bienestar y convivencia | `StudentLifeWellbeing` (`/student-life`) |
| `home.hero` | `home` | Frase destacada, título y 1–6 fotos del carrusel con texto alternativo | `HomeBanner` (`/`) |
| `studentLife.activities` | `studentLife` | Título y 3–12 actividades con foto, título y descripción | `StudentLifeActivities` (`/student-life`) |
| `studentLife.infrastructure` | `studentLife` | Título, introducción, nota opcional y 7–14 espacios con foto, categoría y descripción (los 7 primeros forman el mosaico; el visor muestra todos) | `InfrastructureGallery` (`/student-life`) |

Fotos de los tres últimos bloques (8 de diciembre de 2026): cada elemento lleva `imageUrl` (Biblioteca `/api/v1/media/:id` o `https://`) y `preset`, la clave de una foto base del sitio (`contentCatalogMedia.js`, `MEDIA_PRESET_KEYS`). El contenido base usa los presets, de modo que publicar solo textos conserva las fotos actuales. Si se elige una imagen, tiene prioridad sobre el preset. Cada elemento debe tener una de las dos (422 en `data.<lista>.<n>.imageUrl`). El sitio resuelve los presets con `frontend/src/data/mediaPresets.js`, que el panel reutiliza mediante el alias `@ipc/media-presets` para la vista previa.

## Endpoints

### Públicos

- `GET /api/v1/content` → `200 { data: { blocks: { [key]: publishedData }, updatedAt } }`
- `GET /api/v1/content/:key` → `200 { data: { key, data, publishedVersion, publishedAt } }` o `404 CONTENT_BLOCK_NOT_FOUND` si la clave no existe o nunca se ha publicado.

### Administrativos (solo rol `admin`)

- `GET /api/v1/admin/content?section=all|general|home|admissions|about|alumni|studentLife` → `200 { data: { items, counts } }`. Cada elemento incluye metadatos del catálogo, `status` (`default | draft | published`), `hasDraftChanges`, `version`, `publishedVersion`, `draftData`, `publishedData`, `defaultData` y `revisionCount`.
- `GET /api/v1/admin/content/:key` → `200 { data: block }` o `404`.
- `PATCH /api/v1/admin/content/:key` (CSRF) — body `{ version, data }` → guarda borrador sin afectar el sitio público; auditoría `content.draft_saved`.
- `POST /api/v1/admin/content/:key/publish` (CSRF) — body `{ version, data?, summary? }` → publica directamente (con `data` enviado o el borrador actual), incrementa `publishedVersion`, crea una nueva entrada inmutable en `content_revisions` y registra `content.published`.
- `POST /api/v1/admin/content/:key/discard-draft` (CSRF) — body `{ version }` → descarta cambios no publicados volviendo a `publishedData` (o a los valores base si nunca se publicó); `409 NO_DRAFT_CHANGES` si no había borrador pendiente; auditoría `content.draft_discarded`.
- `GET /api/v1/admin/content/:key/revisions?page=1` → listado paginado (10 por página, más recientes primero) con `items`, `page`, `pageSize`, `total`, `totalPages`, `hasMore`.
- `POST /api/v1/admin/content/:key/revisions/:revisionNumber/restore` (CSRF) — body `{ version, summary? }` → valida el snapshot histórico, crea una **nueva revisión** (`publishedVersion + 1`, `restoredFromRevision = revisionNumber`), actualiza `publishedData` y `draftData`, y registra `content.restored`.

## Bruno y pruebas

- Peticiones manuales: `backend/bruno/43-content-public.bru` a `49-content-restore.bru` (preparadas, no ejecutadas manualmente en la app Bruno).
- Suite automatizada contra PostgreSQL real: `backend/tests/content.test.js`.
- Pruebas unitarias en cliente: `admin/tests/contentMeta.test.js` y `frontend/tests/siteContent.test.js`.

## Módulos complementarios de Etapa 3 (implementados)

- Los módulos específicos `careers/` (4 carreras oficiales) y `documents/` (11 ranuras de PDFs oficiales) quedaron implementados y documentados en [documentsAndCareers.md](documentsAndCareers.md).
