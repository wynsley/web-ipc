// Contadores del escritorio («Pendientes»), en el orden en que conviene
// atenderlos. tone: danger = urgente, warning = falta publicar, info = aviso.
const PENDING_ITEMS = [
  {
    key: "inquiriesOverdue",
    to: "/admision/consultas",
    area: "Consultas",
    tone: "danger",
    label: ["consulta nueva lleva más de 24 h sin atender", "consultas nuevas llevan más de 24 h sin atender"],
  },
  {
    key: "inquiriesNew",
    to: "/admision/consultas",
    area: "Consultas",
    tone: "warning",
    label: ["consulta nueva por atender", "consultas nuevas por atender"],
  },
  {
    key: "campaignDraft",
    to: "/admision/convocatoria",
    area: "Convocatoria",
    tone: "warning",
    label: ["convocatoria en borrador, sin publicar", "convocatorias en borrador, sin publicar"],
  },
  {
    key: "campaignPending",
    to: "/admision/convocatoria",
    area: "Convocatoria",
    tone: "warning",
    label: ["convocatoria publicada con cambios sin publicar", "convocatorias publicadas con cambios sin publicar"],
  },
  {
    key: "eventsPending",
    to: "/eventos",
    area: "Eventos",
    tone: "warning",
    label: ["evento publicado con cambios sin publicar", "eventos publicados con cambios sin publicar"],
  },
  {
    key: "eventsDraft",
    to: "/eventos",
    area: "Eventos",
    tone: "warning",
    label: ["evento próximo sigue en borrador", "eventos próximos siguen en borrador"],
  },
  {
    key: "contentDrafts",
    to: "/contenido?borradores=1",
    area: "Contenido",
    tone: "warning",
    label: ["bloque de contenido con borrador sin publicar", "bloques de contenido con borrador sin publicar"],
  },
  {
    key: "careerDrafts",
    to: "/carreras",
    area: "Carreras",
    tone: "warning",
    label: ["carrera con borrador sin publicar", "carreras con borrador sin publicar"],
  },
  {
    key: "documentsPending",
    to: "/documentos",
    area: "Documentos",
    tone: "warning",
    label: ["PDF con archivo sin publicar", "PDFs con archivo sin publicar"],
  },
  {
    key: "eventsThisWeek",
    to: "/eventos",
    area: "Eventos",
    tone: "info",
    label: ["evento publicado en los próximos 7 días", "eventos publicados en los próximos 7 días"],
  },
  {
    key: "mediaUnused",
    to: "/medios",
    area: "Medios",
    tone: "info",
    label: ["foto sin usar: se borra sola en unos días", "fotos sin usar: se borran solas en unos días"],
  },
];

export function buildPendingItems(counts) {
  if (!counts) return [];
  return PENDING_ITEMS.filter((item) => Number(counts[item.key]) > 0).map(
    ({ label, ...item }) => {
      const count = Number(counts[item.key]);
      return { ...item, count, label: count === 1 ? label[0] : label[1] };
    },
  );
}

// «Al día» solo cuenta lo que pide acción (los avisos informativos no).
export function hasActionablePending(items) {
  return items.some((item) => item.tone !== "info");
}
