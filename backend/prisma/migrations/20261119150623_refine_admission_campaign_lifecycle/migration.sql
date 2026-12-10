-- CreateEnum
CREATE TYPE "AdmissionCampaignStatus" AS ENUM ('draft', 'published', 'finished');

-- AlterTable
ALTER TABLE "admission_campaigns" ADD COLUMN     "examDate" TIMESTAMPTZ(3),
ADD COLUMN     "finishedAt" TIMESTAMPTZ(3),
ADD COLUMN     "status" "AdmissionCampaignStatus" NOT NULL DEFAULT 'draft';

-- CreateIndex
CREATE INDEX "admission_campaigns_status_updatedAt_idx" ON "admission_campaigns"("status", "updatedAt");

-- Backfill existing rows cleanly so at most one campaign remains open (published preferred, then latest updatedAt)
UPDATE "admission_campaigns"
SET "status" = 'published'::"AdmissionCampaignStatus"
WHERE "published" = true;

WITH ranked AS (
  SELECT "id",
         ROW_NUMBER() OVER (ORDER BY "published" DESC, "updatedAt" DESC, "id" DESC) AS rn
  FROM "admission_campaigns"
  WHERE "status" IN ('draft', 'published')
)
UPDATE "admission_campaigns" AS c
SET "status" = 'finished'::"AdmissionCampaignStatus",
    "published" = false,
    "finishedAt" = COALESCE(c."finishedAt", NOW())
FROM ranked
WHERE c."id" = ranked."id" AND ranked.rn > 1;

-- Guarantee at most one current (draft or published) admission campaign in PostgreSQL
CREATE UNIQUE INDEX "admission_campaigns_single_current_idx"
ON "admission_campaigns" ((true))
WHERE "status" IN ('draft', 'published');
