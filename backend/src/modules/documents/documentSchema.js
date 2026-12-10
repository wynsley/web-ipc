import { z } from "zod";
import { AppError } from "../../middleware/errors.js";

export const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024;
const PDF_HEADER = Buffer.from("%PDF-");

export const documentMetadataSchema = z
  .object({
    version: z.number().int().min(1),
    title: z
      .string()
      .trim()
      .min(2, "El título debe tener al menos 2 caracteres.")
      .max(140, "El título admite como máximo 140 caracteres."),
    description: z
      .string()
      .trim()
      .min(5, "La descripción debe tener al menos 5 caracteres.")
      .max(400, "La descripción admite como máximo 400 caracteres."),
  })
  .strict();

export const documentVersionSchema = z
  .object({
    version: z.number().int().min(1),
  })
  .strict();

export function validatePdfBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 16 || buffer.length > DOCUMENT_MAX_BYTES) {
    throw new AppError(422, "INVALID_DOCUMENT", "Selecciona un archivo PDF válido de hasta 10 MB.");
  }
  if (!buffer.subarray(0, 5).equals(PDF_HEADER)) {
    throw new AppError(
      422,
      "INVALID_DOCUMENT",
      "El archivo no es un PDF válido (encabezado %PDF ausente).",
    );
  }
  const tailWindow = buffer.subarray(Math.max(0, buffer.length - 2048)).toString("latin1");
  if (!tailWindow.includes("%%EOF")) {
    throw new AppError(422, "INVALID_DOCUMENT", "El archivo PDF parece estar incompleto o dañado.");
  }
}

export function sanitizePdfFileName(rawName, slotKey) {
  const base = String(rawName ?? "")
    .replace(/\\/g, "/")
    .split("/")
    .pop()
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  const stem = base.replace(/\.pdf$/i, "").slice(0, 120) || slotKey.replace(/\./g, "-");
  return `${stem}.pdf`;
}
