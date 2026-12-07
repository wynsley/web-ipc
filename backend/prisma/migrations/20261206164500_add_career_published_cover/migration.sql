-- AlterTable
ALTER TABLE "careers" ADD COLUMN "publishedCoverImageUrl" VARCHAR(2048);

-- Backfill: la portada publicada sale de publishedData, no del borrador.
UPDATE "careers"
SET "publishedCoverImageUrl" = NULLIF("publishedData"->>'coverImageUrl', '')
WHERE "published" = true AND "publishedData" IS NOT NULL;
