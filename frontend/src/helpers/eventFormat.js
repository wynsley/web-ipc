import { toDayKey } from "../../utils/calendarDates";

// Formato y consultas de eventos (zona horaria de Lima). Antes vivían en
// data/events/evenst.js junto a un arreglo de prueba que ya no se usa.
const TZ = "America/Lima";

const dateFmt = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: TZ,
});
const timeFmt = new Intl.DateTimeFormat("es-PE", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: TZ,
});
const dayFmt = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  timeZone: TZ,
});
const monthFmt = new Intl.DateTimeFormat("es-PE", {
  month: "long",
  timeZone: TZ,
});
const yearFmt = new Intl.DateTimeFormat("es-PE", {
  year: "numeric",
  timeZone: TZ,
});

export const formatEventDate = (date) => dateFmt.format(new Date(date));
export const formatEventTime = (date) => timeFmt.format(new Date(date));
export const formatEventDay = (date) => dayFmt.format(new Date(date));
export const formatEventMonth = (date) => monthFmt.format(new Date(date));
export const formatEventYear = (date) => yearFmt.format(new Date(date));

/**
 * "10 de noviembre de 2026 · 9:00 a. m. – 6:00 p. m."  (mismo día)
 * "Del 10 al 12 de noviembre de 2026"                   (varios días)
 */
export function formatEventSchedule(event) {
  const start = event.date;
  const end = event.endDate;

  if (!end) return `${formatEventDate(start)} · ${formatEventTime(start)}`;

  if (toDayKey(start) === toDayKey(end)) {
    return `${formatEventDate(start)} · ${formatEventTime(start)} – ${formatEventTime(end)}`;
  }

  const sameMonth =
    formatEventMonth(start) === formatEventMonth(end) &&
    formatEventYear(start) === formatEventYear(end);

  return sameMonth
    ? `Del ${formatEventDay(start)} al ${formatEventDate(end)}`
    : `Del ${formatEventDate(start)} al ${formatEventDate(end)}`;
}

/* ---------------- Consultas ---------------- */

const byDateAsc = (a, b) => new Date(a.date) - new Date(b.date);
const byDateDesc = (a, b) => new Date(b.date) - new Date(a.date);

/** Un evento ya pasó cuando terminó (si dura varios días, sigue "vigente" hasta el último). */
export const isPastEvent = (event, now = Date.now()) =>
  new Date(event.endDate ?? event.date).getTime() < now;

/** Eventos que aún no terminaron, del más cercano al más lejano. */
export const getUpcomingEvents = (events, now = Date.now()) =>
  events.filter((e) => !isPastEvent(e, now)).sort(byDateAsc);

/** Eventos que ya terminaron, del más reciente al más antiguo. */
export const getPastEvents = (events, now = Date.now()) =>
  events.filter((e) => isPastEvent(e, now)).sort(byDateDesc);

/** Eventos marcados como destacados (featured: true), los más recientes primero. */
export const getFeaturedEvents = (events) =>
  events.filter((e) => e.featured).sort(byDateDesc);

/** Evento futuro más cercano. Si ya pasaron todos, devuelve el último. */
export function getUpcomingEvent(events) {
  return getUpcomingEvents(events)[0] ?? getPastEvents(events)[0];
}
