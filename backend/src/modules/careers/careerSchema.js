import { z } from "zod";
import { imageCropSchema } from "../media/imageCropSchema.js";

const LOCAL_MEDIA_PATTERN =
  /^\/api\/v1\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

function isSafeHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const trimmedText = (min, max, label) =>
  z
    .string()
    .trim()
    .min(min, `${label} debe tener al menos ${min} caracteres.`)
    .max(max, `${label} admite como máximo ${max} caracteres.`);

const optionalImageUrl = z
  .string()
  .trim()
  .max(2048, "La URL de imagen es demasiado larga.")
  .refine(
    (value) => value === "" || LOCAL_MEDIA_PATTERN.test(value) || isSafeHttpsUrl(value),
    "Usa una imagen subida desde el equipo, la Biblioteca o una URL https://.",
  )
  .default("");

const titledDescriptionSchema = z
  .object({
    title: trimmedText(2, 100, "El título"),
    description: trimmedText(5, 360, "La descripción"),
  })
  .strict();

const curriculumCycleSchema = z
  .object({
    title: trimmedText(2, 60, "El nombre del ciclo"),
    courses: z
      .array(trimmedText(2, 100, "Cada curso"))
      .min(1, "Incluye al menos un curso en el ciclo.")
      .max(12, "Se permiten como máximo 12 cursos por ciclo."),
  })
  .strict();

export const careerDataSchema = z
  .object({
    title: trimmedText(3, 120, "El nombre de la carrera"),
    shortSummary: trimmedText(10, 500, "El resumen de la carrera"),
    duration: trimmedText(2, 60, "La duración"),
    modality: trimmedText(2, 60, "La modalidad"),
    degreeTitle: trimmedText(4, 120, "El título obtenido"),
    coverImageUrl: optionalImageUrl,
    coverImageCrop: imageCropSchema.optional(),
    highlights: z
      .array(titledDescriptionSchema)
      .max(4, "Se permiten como máximo 4 destacados.")
      .default([]),
    learningAreas: z
      .array(titledDescriptionSchema)
      .min(1, "Incluye al menos un área de aprendizaje.")
      .max(8, "Se permiten como máximo 8 áreas de aprendizaje."),
    workplaces: z
      .array(trimmedText(2, 120, "Cada ámbito laboral"))
      .min(1, "Incluye al menos un ámbito laboral.")
      .max(10, "Se permiten como máximo 10 ámbitos laborales."),
    benefits: z
      .array(titledDescriptionSchema)
      .min(1, "Incluye al menos un beneficio.")
      .max(6, "Se permiten como máximo 6 beneficios."),
    curriculumCycles: z
      .array(curriculumCycleSchema)
      .max(8, "Se permiten como máximo 8 ciclos.")
      .default([]),
  })
  .strict();

export const careerDraftInputSchema = z
  .object({
    version: z.number().int().min(0),
    data: careerDataSchema,
  })
  .strict();

export const careerPublishInputSchema = z
  .object({
    version: z.number().int().min(0),
    data: careerDataSchema.optional(),
  })
  .strict();

export const careerDiscardInputSchema = z
  .object({
    version: z.number().int().min(1),
  })
  .strict();
