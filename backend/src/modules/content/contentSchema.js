import { z } from "zod";
import { imageCropSchema } from "../media/imageCropSchema.js";
import {
  AGREEMENT_ICON_KEYS,
  ALUMNI_STAT_ICON_KEYS,
  MEDIA_PRESET_KEYS,
  TIMELINE_ICON_KEYS,
  WELLBEING_ICON_KEYS,
} from "./contentCatalog.js";

const LOCAL_MEDIA_PATTERN =
  /^\/api\/v1\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

function isSafeHttpsUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const requiredHttpsUrl = z
  .string()
  .trim()
  .min(1, "Ingresa una URL válida.")
  .max(2048, "La URL es demasiado larga.")
  .refine(isSafeHttpsUrl, "Usa una URL segura con https://.");

const optionalHttpsUrl = z
  .string()
  .trim()
  .max(2048, "La URL es demasiado larga.")
  .refine((value) => value === "" || isSafeHttpsUrl(value), "Usa una URL segura con https://.");

const optionalImageUrl = z
  .string()
  .trim()
  .max(2048, "La URL de la imagen es demasiado larga.")
  .refine(
    (value) => value === "" || LOCAL_MEDIA_PATTERN.test(value) || isSafeHttpsUrl(value),
    "Usa una imagen subida desde el equipo, la Biblioteca o una URL https://.",
  )
  .default("");

const optionalEmail = z
  .string()
  .trim()
  .max(254, "El correo es demasiado largo.")
  .refine(
    (value) => value === "" || z.email().safeParse(value).success,
    "Ingresa un correo electrónico válido.",
  );

const optionalWhatsapp = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s\-()+]/g, ""))
  .refine(
    (value) => value === "" || /^\d{9,15}$/.test(value),
    "Ingresa un número de WhatsApp de 9 a 15 dígitos (ej. 51946795283).",
  );

const trimmedText = (min, max, label) =>
  z
    .string()
    .trim()
    .min(min, `${label} debe tener al menos ${min} caracteres.`)
    .max(max, `${label} admite como máximo ${max} caracteres.`);

const optionalText = (max) => z.string().trim().max(max, `Máximo ${max} caracteres.`).default("");

const siteContactSchema = z
  .object({
    address: trimmedText(3, 200, "La dirección"),
    mapsUrl: optionalHttpsUrl.default(""),
    headerSchedule: trimmedText(3, 100, "El horario breve del encabezado"),
    scheduleDays: trimmedText(2, 80, "Los días de atención"),
    scheduleHours: trimmedText(3, 80, "El rango horario"),
    shiftsLabel: trimmedText(3, 100, "Los turnos"),
    phone: optionalText(30),
    whatsappNumber: optionalWhatsapp.default(""),
    email: optionalEmail.default(""),
    q10Url: requiredHttpsUrl,
    facebookUrl: optionalHttpsUrl.default(""),
    instagramUrl: optionalHttpsUrl.default(""),
    tiktokUrl: optionalHttpsUrl.default(""),
  })
  .strict();

const feeItemSchema = z
  .object({
    label: trimmedText(1, 60, "El concepto"),
    amount: z.coerce
      .number()
      .int("El importe debe ser un número entero.")
      .min(0, "El importe no puede ser negativo.")
      .max(100000, "El importe excede el límite permitido."),
  })
  .strict();

const admissionsFeesSchema = z
  .object({
    sectionTitle: trimmedText(2, 100, "El título de la tarjeta"),
    homeCardTitle: trimmedText(2, 80, "El título en Inicio"),
    currency: trimmedText(1, 10, "La moneda"),
    items: z
      .array(feeItemSchema)
      .min(1, "Incluye al menos un concepto de costo.")
      .max(6, "Se permiten como máximo 6 conceptos."),
    footnote: optionalText(240),
  })
  .strict();

const statItemSchema = z
  .object({
    value: z.coerce
      .number()
      .int("El valor debe ser un número entero.")
      .min(0, "El valor no puede ser negativo.")
      .max(1000000, "El valor excede el límite permitido."),
    prefix: z.enum(["", "+"], { message: "Usa vacío o el signo +." }),
    suffix: optionalText(12),
    description: trimmedText(2, 80, "La descripción"),
  })
  .strict();

const homeStatsSchema = z
  .object({
    items: z
      .array(statItemSchema)
      .length(3, "Las cifras institucionales deben contener exactamente 3 indicadores."),
  })
  .strict();

const processStepSchema = z
  .object({
    title: trimmedText(2, 100, "El título del paso"),
    description: trimmedText(4, 300, "La descripción del paso"),
  })
  .strict();

const admissionsProcessSchema = z
  .object({
    requirements: z
      .array(trimmedText(2, 240, "Cada requisito"))
      .min(1, "Incluye al menos un requisito.")
      .max(10, "Se permiten como máximo 10 requisitos."),
    steps: z
      .array(processStepSchema)
      .min(1, "Incluye al menos un paso.")
      .max(6, "Se permiten como máximo 6 pasos."),
    modality: trimmedText(2, 60, "La modalidad"),
    modalityDescription: trimmedText(4, 240, "La descripción de modalidad"),
    shifts: z
      .array(trimmedText(2, 40, "Cada turno"))
      .min(1, "Incluye al menos un turno.")
      .max(4, "Se permiten como máximo 4 turnos."),
  })
  .strict();

const identityValueSchema = z
  .object({
    title: trimmedText(2, 60, "El título del valor"),
    text: trimmedText(5, 300, "La descripción del valor"),
  })
  .strict();

const aboutIdentitySchema = z
  .object({
    missionTitle: trimmedText(2, 60, "El título de misión"),
    missionText: trimmedText(10, 1000, "El texto de misión"),
    visionTitle: trimmedText(2, 60, "El título de visión"),
    visionText: trimmedText(10, 1000, "El texto de visión"),
    valuesIntro: trimmedText(5, 300, "La introducción de valores"),
    values: z
      .array(identityValueSchema)
      .min(1, "Incluye al menos un valor institucional.")
      .max(8, "Se permiten como máximo 8 valores institucionales."),
  })
  .strict();

const agreementItemSchema = z
  .object({
    title: trimmedText(2, 80, "El nombre del convenio"),
    description: trimmedText(5, 260, "La descripción del convenio"),
    iconKey: z.enum(AGREEMENT_ICON_KEYS, {
      message: "Selecciona un ícono institucional válido.",
    }),
  })
  .strict();

const homeAgreementsSchema = z
  .object({
    items: z
      .array(agreementItemSchema)
      .min(1, "Incluye al menos un convenio.")
      .max(12, "Se permiten como máximo 12 convenios."),
  })
  .strict();

const timelineMilestoneSchema = z
  .object({
    title: trimmedText(2, 80, "El título del hito"),
    text: trimmedText(5, 320, "La descripción del hito"),
    iconKey: z.enum(TIMELINE_ICON_KEYS, {
      message: "Selecciona un ícono válido para el hito.",
    }),
  })
  .strict();

const aboutTimelineSchema = z
  .object({
    intro: trimmedText(10, 400, "La introducción histórica"),
    milestones: z
      .array(timelineMilestoneSchema)
      .min(1, "Incluye al menos un hito.")
      .max(6, "Se permiten como máximo 6 hitos."),
  })
  .strict();

const teamMemberSchema = z
  .object({
    name: trimmedText(2, 100, "El nombre"),
    profession: trimmedText(2, 100, "La profesión"),
    position: trimmedText(2, 100, "El cargo"),
    description: trimmedText(5, 320, "La reseña"),
    photoUrl: optionalImageUrl,
    imageCrop: imageCropSchema.optional(),
    subjects: z
      .array(trimmedText(2, 100, "Cada asignatura"))
      .max(10, "Se permiten como máximo 10 asignaturas por integrante.")
      .default([]),
  })
  .strict();

const aboutTeamSchema = z
  .object({
    intro: trimmedText(5, 320, "La introducción del equipo"),
    members: z
      .array(teamMemberSchema)
      .min(1, "Incluye al menos un integrante.")
      .max(24, "Se permiten como máximo 24 integrantes."),
  })
  .strict();

const alumniStatSchema = z
  .object({
    number: trimmedText(1, 20, "La cifra"),
    label: trimmedText(2, 100, "La etiqueta"),
    iconKey: z.enum(ALUMNI_STAT_ICON_KEYS, {
      message: "Selecciona un ícono válido.",
    }),
  })
  .strict();

const alumniStatsSchema = z
  .object({
    items: z
      .array(alumniStatSchema)
      .min(1, "Incluye al menos un indicador.")
      .max(6, "Se permiten como máximo 6 indicadores."),
  })
  .strict();

const graduateItemSchema = z
  .object({
    name: trimmedText(2, 100, "El nombre"),
    description: trimmedText(5, 240, "La reseña laboral"),
    year: z
      .string()
      .trim()
      .regex(/^\d{4}$/, "Ingresa un año de promoción de 4 dígitos (ej. 2023)."),
    photoUrl: optionalImageUrl,
    imageCrop: imageCropSchema.optional(),
  })
  .strict();

const alumniGraduatesSchema = z
  .object({
    intro: trimmedText(5, 320, "La introducción"),
    items: z
      .array(graduateItemSchema)
      .min(1, "Incluye al menos un egresado destacado.")
      .max(20, "Se permiten como máximo 20 egresados."),
  })
  .strict();

const wellbeingItemSchema = z
  .object({
    title: trimmedText(2, 80, "El título"),
    description: trimmedText(5, 320, "La descripción"),
    iconKey: z.enum(WELLBEING_ICON_KEYS, {
      message: "Selecciona un ícono válido.",
    }),
  })
  .strict();

const studentLifeWellbeingSchema = z
  .object({
    title: trimmedText(3, 100, "El título de la sección"),
    intro: trimmedText(10, 400, "La introducción"),
    items: z
      .array(wellbeingItemSchema)
      .min(1, "Incluye al menos un pilar de bienestar.")
      .max(9, "Se permiten como máximo 9 pilares."),
  })
  .strict();

const privacySectionSchema = z
  .object({
    title: trimmedText(2, 120, "El título de la sección"),
    text: trimmedText(10, 1500, "El texto de la sección"),
  })
  .strict();

const privacyPolicySchema = z
  .object({
    title: trimmedText(3, 100, "El título de la política"),
    noticeTitle: optionalText(120),
    noticeBody: optionalText(600),
    sections: z
      .array(privacySectionSchema)
      .min(1, "Incluye al menos una sección.")
      .max(12, "Se permiten como máximo 12 secciones."),
  })
  .strict();

// Cada foto viene de la Biblioteca (imageUrl) o es una foto base del sitio (preset).
const photoFields = {
  imageUrl: optionalImageUrl,
  imageCrop: imageCropSchema.optional(),
  preset: z
    .enum(["", ...MEDIA_PRESET_KEYS], { message: "La foto base seleccionada no es válida." })
    .default(""),
  alt: optionalText(160),
};

function requirePhotos(listKey, label) {
  return (data, ctx) => {
    data[listKey].forEach((item, index) => {
      if (!item.imageUrl && !item.preset) {
        ctx.addIssue({
          code: "custom",
          path: [listKey, index, "imageUrl"],
          message: `Elige una imagen para ${label} ${index + 1}.`,
        });
      }
    });
  };
}

const heroSlideSchema = z.object(photoFields).strict();

const homeHeroSchema = z
  .object({
    eyebrow: trimmedText(3, 80, "La frase destacada"),
    title: trimmedText(3, 80, "El título"),
    slides: z
      .array(heroSlideSchema)
      .min(1, "Incluye al menos una foto en la portada.")
      .max(6, "Se permiten como máximo 6 fotos en la portada."),
  })
  .strict()
  .superRefine(requirePhotos("slides", "la foto"));

const activityItemSchema = z
  .object({
    title: trimmedText(2, 80, "El título de la actividad"),
    description: trimmedText(10, 300, "La descripción de la actividad"),
    ...photoFields,
  })
  .strict();

const studentLifeActivitiesSchema = z
  .object({
    title: trimmedText(5, 120, "El título de la sección"),
    items: z
      .array(activityItemSchema)
      .min(3, "Incluye al menos 3 actividades para completar el carrusel.")
      .max(12, "Se permiten como máximo 12 actividades."),
  })
  .strict()
  .superRefine(requirePhotos("items", "la actividad"));

const spaceItemSchema = z
  .object({
    title: trimmedText(2, 80, "El nombre del espacio"),
    category: trimmedText(2, 40, "La categoría"),
    description: trimmedText(10, 240, "La descripción del espacio"),
    ...photoFields,
  })
  .strict();

const studentLifeInfrastructureSchema = z
  .object({
    title: trimmedText(5, 120, "El título de la sección"),
    intro: trimmedText(10, 400, "La introducción"),
    note: optionalText(160),
    items: z
      .array(spaceItemSchema)
      .min(7, "El mosaico necesita al menos 7 espacios con foto.")
      .max(14, "Se permiten como máximo 14 espacios."),
  })
  .strict()
  .superRefine(requirePhotos("items", "el espacio"));

export const BLOCK_DATA_SCHEMAS = {
  "site.contact": siteContactSchema,
  "admissions.fees": admissionsFeesSchema,
  "home.stats": homeStatsSchema,
  "admissions.process": admissionsProcessSchema,
  "about.identity": aboutIdentitySchema,
  "home.agreements": homeAgreementsSchema,
  "about.timeline": aboutTimelineSchema,
  "about.team": aboutTeamSchema,
  "alumni.stats": alumniStatsSchema,
  "alumni.graduates": alumniGraduatesSchema,
  "studentLife.wellbeing": studentLifeWellbeingSchema,
  "privacy.policy": privacyPolicySchema,
  "home.hero": homeHeroSchema,
  "studentLife.activities": studentLifeActivitiesSchema,
  "studentLife.infrastructure": studentLifeInfrastructureSchema,
};

const optionalSummary = z
  .string()
  .trim()
  .max(300, "El resumen del cambio admite como máximo 300 caracteres.")
  .optional()
  .transform((value) => (value ? value : null));

export function createDraftInputSchema(key) {
  return z
    .object({
      version: z.number().int().min(0),
      data: BLOCK_DATA_SCHEMAS[key],
    })
    .strict();
}

export function createPublishInputSchema(key) {
  return z
    .object({
      version: z.number().int().min(0),
      data: BLOCK_DATA_SCHEMAS[key].optional(),
      summary: optionalSummary,
    })
    .strict();
}

export const discardDraftInputSchema = z
  .object({
    version: z.number().int().min(1),
  })
  .strict();

export const restoreRevisionInputSchema = z
  .object({
    version: z.number().int().min(1),
    summary: optionalSummary,
  })
  .strict();

export const revisionNumberSchema = z.coerce.number().int().min(1).max(1000000);

export function validateStoredBlockData(key, raw) {
  return BLOCK_DATA_SCHEMAS[key].parse(raw);
}

export function extractLocalMediaIds(value) {
  const found = new Set();
  const visit = (node) => {
    if (typeof node === "string") {
      const match = node.match(LOCAL_MEDIA_PATTERN);
      if (match) found.add(match[1].toLowerCase());
      return;
    }
    if (Array.isArray(node)) {
      for (const item of node) visit(item);
      return;
    }
    if (node && typeof node === "object") {
      for (const entry of Object.values(node)) visit(entry);
    }
  };
  visit(value);
  return [...found].sort();
}
