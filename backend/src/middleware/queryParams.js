import { z } from "zod";
import { AppError } from "./errors.js";

const pageSchema = z.coerce.number().int().min(1).max(100000);
const uuidSchema = z.uuid();

export function parsePageQuery(c) {
  const result = pageSchema.safeParse(c.req.query("page") ?? 1);
  if (!result.success) throw new AppError(422, "INVALID_PAGE", "Página inválida.");
  return result.data;
}

export function assertUuidParam(c, paramName, createError) {
  const value = c.req.param(paramName);
  if (!uuidSchema.safeParse(value).success) throw createError();
  return value;
}
