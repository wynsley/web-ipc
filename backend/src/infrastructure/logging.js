// Campos de diagnóstico seguros para los logs JSON: nombre y código del error
// (por ejemplo P2024, P1001, ENOSPC o EACCES). Nunca el mensaje, SQL ni datos recibidos.
export function errorLogFields(error) {
  const fields = {};
  if (typeof error?.name === "string") fields.errorName = error.name;
  if (typeof error?.code === "string" || typeof error?.code === "number") {
    fields.errorCode = error.code;
  }
  return fields;
}

export function logError(event, error, extra = {}) {
  console.error(JSON.stringify({ event, ...extra, ...errorLogFields(error) }));
}
