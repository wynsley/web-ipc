// Cambios pendientes de un registro publicado (eventos, convocatoria): se
// guardan en `pendingChanges` y la web sigue mostrando las columnas hasta que
// se publican.

// jsonb no conserva el orden de las claves: compara con claves ordenadas.
const stableJson = (value) =>
  JSON.stringify(value, (_key, item) =>
    item && typeof item === "object" && !Array.isArray(item) && !(item instanceof Date)
      ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)))
      : item,
  );

// Une lo ya pendiente con los cambios nuevos y deja solo lo que difiere de lo
// publicado; si el resultado queda vacío no hay nada pendiente.
export function pickPending(current, changes, fields) {
  const pending = {};
  for (const field of fields) {
    const value = field in changes ? changes[field] : (current.pendingChanges ?? {})[field];
    if (value === undefined) continue;
    if (stableJson(value) !== stableJson(current[field] ?? null)) pending[field] = value;
  }
  return pending;
}

// Las fechas llegan como Date y se guardan en JSON como texto ISO.
export function revivePending(pending, dateFields = []) {
  const data = { ...pending };
  for (const field of dateFields) {
    if (typeof data[field] === "string") data[field] = new Date(data[field]);
  }
  return data;
}
