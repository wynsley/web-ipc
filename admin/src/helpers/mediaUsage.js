export const USAGE_PREFIX = {
  event: "Evento",
  campaign: "Convocatoria",
  content: "Contenido",
  career: "Carrera",
  revision: "Historial de Contenido",
};

export function usageLabel(usage) {
  return `${USAGE_PREFIX[usage.type] || "Uso"}: ${usage.label}`;
}

export function mediaStatus(item) {
  if (item.isPublished) return { label: "En el sitio público", variant: "success" };
  if (item.usageCount > 0)
    return { label: `En uso (${item.usageCount})`, variant: "institutional" };
  return { label: "Sin uso", variant: "neutral" };
}

// La URL no cambia al reemplazar; la versión evita mostrar la vista previa anterior.
export function mediaPreviewUrl(item) {
  return item.replacedAt
    ? `${item.imageUrl}?v=${encodeURIComponent(item.replacedAt)}`
    : item.imageUrl;
}
