# Convocatoria y afiche de admisión (`admissions`)

Estado del 19 de noviembre de 2026. Implementados el modelo de **convocatoria única vigente + historial cerrado** (`admission_campaigns`), cierre automático al terminar el día del examen en hora de Lima, integración con almacenamiento/limpieza de medios, peticiones Bruno 37–42, panel `/admin/admision/convocatoria` y visor completo del afiche en `/admissions`.

## Modelo de datos e invariante en PostgreSQL

- Tabla `admission_campaigns` (migraciones `20261119144314_add_admission_campaigns` y `20261119150623_refine_admission_campaign_lifecycle`): `id`, `eyebrow`, `title`, `examDate` (`timestamptz`), `examDateLabel`, `introduction`, `description`, `guidanceTitle`, `guidance`, `ctaLabel`, `bannerUrl` (HTTPS o `/api/v1/media/<uuid>`), `bannerAlt`, `status` (`draft | published | finished`), `published`, `publishedAt`, `finishedAt`, `version`, `createdAt`, `updatedAt`.
- **Índice único parcial en PostgreSQL (`admission_campaigns_single_current_idx`)**: impide a nivel de base de datos tener más de una convocatoria en estado `draft` o `published` al mismo tiempo, incluso ante solicitudes concurrentes (`409 CAMPAIGN_ALREADY_OPEN`). Solo cuando la convocatoria vigente se finaliza (`finished`) queda libre el espacio para preparar la siguiente.

## Cierre automático al concluir el examen

- Política pura en `backend/src/modules/admissions/admissionCampaignPolicy.js`: una convocatoria publicada permanece visible durante todo el día de `examDate` en zona `America/Lima` (`23:59:59.999-05:00`) y expira al iniciar el día siguiente.
- `admissionCampaignMaintenanceService.js` + trabajo horario `backend/src/jobs/admissionCampaignAutoFinish.js` (y cierre perezoso al leer `/campaign`, `/current` o crear una nueva) pasan automáticamente la convocatoria vencida a `status = "finished"`, `published = false`, registran `finishedAt` y auditan `admission.campaign_auto_finished` (`actorId: null`, `requestId: "job:<uuid>"`).

## Contratos HTTP

### Lectura pública

| Método y ruta | Comportamiento |
| --- | --- |
| `GET /api/v1/admissions/campaign` | Público (`Cache-Control: no-store`). Cierra automáticamente si expiró y devuelve `{ data: { campaign, serverTime } }`; `campaign` es `null` entre ciclos (la web pública muestra respaldo institucional limpio). |

### Gestión administrativa (`/api/v1/admin/admissions/campaigns`)

Requiere `Bearer`, `X-IPC-Client: admin`, origen válido y rol `admin` o `admissions` (`events` recibe `403`). Todas las mutaciones exigen `X-CSRF-Token`.

| Método y ruta | Comportamiento |
| --- | --- |
| `GET /api/v1/admin/admissions/campaigns/current` | Devuelve la única convocatoria abierta (`draft` o `published`, o `null` si el espacio está libre), más `historyCount` y `serverTime`. |
| `GET /api/v1/admin/admissions/campaigns/history?page=1` | Lista paginada de solo lectura de convocatorias `finished` (10/página; `total`, `pageSize`, `totalPages`, `hasMore`). |
| `POST /api/v1/admin/admissions/campaigns` | Crea el borrador único (`201`). Rechaza fechas de examen ya pasadas (`422 INVALID_EXAM_DATE`) y rechaza si ya existe una convocatoria abierta (`409 CAMPAIGN_ALREADY_OPEN`). |
| `PATCH /api/v1/admin/admissions/campaigns/:id` | En `draft` edita el borrador; en `published` guarda los cambios como pendientes (`pendingChanges`) sin tocar la web (`admission.campaign_changes_saved`). `version` optimista; rechaza convocatorias `finished` (`409 CAMPAIGN_FINISHED`). |
| `POST /api/v1/admin/admissions/campaigns/:id/publish-changes` | Aplica los cambios pendientes a la convocatoria publicada (`409` si no hay). |
| `DELETE /api/v1/admin/admissions/campaigns/:id/pending` | Descarta los cambios pendientes; la web sigue igual. |
| `POST /api/v1/admin/admissions/campaigns/:id/publish` | Publica el borrador vigente (`draft → published`, `admission.campaign_published`). |
| `POST /api/v1/admin/admissions/campaigns/:id/unpublish` | Pausa la convocatoria publicada devolviéndola a borrador (`published → draft`, `admission.campaign_withdrawn`). |
| `POST /api/v1/admin/admissions/campaigns/:id/finish` | Finaliza y archiva la convocatoria vigente (`draft|published → finished`, `admission.campaign_finished`), moviéndola al Historial y liberando el espacio para el siguiente ciclo. |
| `DELETE /api/v1/admin/admissions/campaigns/:id` | Descarta únicamente un borrador (`204`, `409` si está publicada o finalizada). |

## Medios y auditoría

- El rol `admissions` puede subir afiches (`POST /api/v1/admin/images`) y previsualizar borradores privados.
- `imageRepository.isPublished` solo expone públicamente afiches de convocatorias en estado `published` y no expiradas; `imageMaintenanceRepository.claim` conserva las imágenes referenciadas por convocatorias vigentes e históricas.
- Las acciones `admission.campaign_*` se registran en `audit_logs` bajo la categoría **Convocatorias** de `/admin/auditoria`.

## Colección Bruno

Peticiones manuales en `backend/bruno/37-admission-campaign-public.bru` hasta `42-admission-campaign-finish.bru` (preparadas; ejecución manual en Bruno pendiente).
