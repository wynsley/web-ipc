import { logError } from "../infrastructure/logging.js";

export class AppError extends Error {
  // fields: mensajes de validación por campo. details: datos de apoyo (p. ej. usos de una imagen).
  constructor(status, code, message, fields, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.details = details;
  }
}

export function handleError(error, c) {
  if (error instanceof AppError) {
    return c.json(
      {
        error: {
          code: error.code,
          message: error.message,
          ...(error.fields ? { fields: error.fields } : {}),
          ...(error.details ? { details: error.details } : {}),
        },
        requestId: c.get("requestId"),
      },
      error.status,
    );
  }
  // No registrar cuerpos, cabeceras, mensajes SQL ni credenciales.
  logError("request_failed", error, { requestId: c.get("requestId") });
  return c.json(
    {
      error: { code: "INTERNAL_ERROR", message: "No se pudo completar la solicitud." },
      requestId: c.get("requestId"),
    },
    500,
  );
}
