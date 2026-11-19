import { z } from "zod";

const mediaUrlSchema = z.union([
  z.url({ protocol: /^https$/ }).max(2048),
  z
    .string()
    .regex(/^\/api\/v1\/media\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/),
]);

export const campaignFields = z
  .object({
    eyebrow: z.string().trim().min(2).max(80),
    title: z.string().trim().min(2).max(140),
    examDate: z.iso.datetime({ offset: true }).transform((value) => new Date(value)),
    examDateLabel: z.string().trim().min(2).max(80).optional(),
    introduction: z.string().trim().min(5).max(400),
    description: z.string().trim().min(5).max(1000),
    guidanceTitle: z.string().trim().min(2).max(120),
    guidance: z.string().trim().min(5).max(400),
    ctaLabel: z.string().trim().min(2).max(60),
    bannerUrl: mediaUrlSchema.nullable().optional(),
    bannerAlt: z.string().trim().max(200).optional(),
  })
  .strict();

export const campaignVersionInput = z
  .object({
    version: z.number().int().positive(),
  })
  .strict();

export const campaignEditInput = campaignFields
  .partial()
  .extend(campaignVersionInput.shape)
  .refine((input) => Object.keys(input).length > 1, {
    message: "Indica al menos un cambio.",
  });
