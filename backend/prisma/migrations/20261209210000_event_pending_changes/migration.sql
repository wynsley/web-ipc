-- Cambios pendientes de publicar en un evento publicado.
ALTER TABLE "events" ADD COLUMN "pendingChanges" JSONB,
ADD COLUMN "pendingImageUrl" VARCHAR(2048);

CREATE INDEX "events_pendingImageUrl_idx" ON "events"("pendingImageUrl");
