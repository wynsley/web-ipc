-- Cambios pendientes de la convocatoria publicada (modelo único de borrador).
ALTER TABLE "admission_campaigns" ADD COLUMN "pendingChanges" JSONB,
ADD COLUMN "pendingBannerUrl" VARCHAR(2048);

-- CreateIndex
CREATE INDEX "admission_campaigns_pendingBannerUrl_idx" ON "admission_campaigns"("pendingBannerUrl");
