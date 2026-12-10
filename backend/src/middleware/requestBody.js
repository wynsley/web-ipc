import { bodyLimit } from "hono/body-limit";
import { AppError } from "./errors.js";

export const limitBody = (maxBytes) =>
  bodyLimit({
    maxSize: maxBytes,
    onError: () => {
      throw new AppError(413, "BODY_TOO_LARGE", "El cuerpo excede el tamaño permitido.");
    },
  });

export async function requireJson(c, next) {
  if (
    !["GET", "HEAD", "OPTIONS"].includes(c.req.method) &&
    c.req.header("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json"
  ) {
    throw new AppError(415, "JSON_REQUIRED", "Usa Content-Type: application/json.");
  }
  await next();
}

const DEFAULT_JSON_LIMIT = 16 * 1024;

// Acepta { maxBytes } o directamente un número de bytes.
export function jsonBody(options = {}) {
  if (typeof options !== "number" && (options === null || typeof options !== "object")) {
    throw new TypeError("jsonBody requiere { maxBytes } o un número de bytes.");
  }
  const maxBytes = typeof options === "number" ? options : (options.maxBytes ?? DEFAULT_JSON_LIMIT);
  if (!Number.isInteger(maxBytes) || maxBytes <= 0) {
    throw new TypeError("jsonBody requiere un límite entero positivo en bytes.");
  }
  return [requireJson, limitBody(maxBytes)];
}
