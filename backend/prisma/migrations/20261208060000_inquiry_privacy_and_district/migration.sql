-- AlterTable: evidencia del consentimiento (Ley N.° 29733). Las consultas previas quedan en NULL.
ALTER TABLE "inquiries" ADD COLUMN "privacyAcceptedAt" TIMESTAMPTZ(3);

-- El formulario pide distrito o ciudad en lugar de la dirección completa (minimización de datos).
ALTER TABLE "inquiries" RENAME COLUMN "address" TO "district";
