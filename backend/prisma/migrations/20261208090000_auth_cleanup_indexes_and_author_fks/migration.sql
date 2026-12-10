-- M-04: índices para auditoría y archivado de consultas, y relaciones de autoría
-- con ON DELETE SET NULL. Antes de crear las FK se ponen en NULL los ids que ya
-- no apuntan a una cuenta (se conserva el nombre guardado en cada fila).
-- El índice parcial "admission_campaigns_single_current_idx" no se toca.

-- AlterTable
ALTER TABLE "event_changes" ALTER COLUMN "actorId" DROP NOT NULL;

UPDATE "event_changes" SET "actorId" = NULL
WHERE "actorId" IS NOT NULL AND "actorId" NOT IN (SELECT "id" FROM "admins");
UPDATE "content_blocks" SET "publishedById" = NULL
WHERE "publishedById" IS NOT NULL AND "publishedById" NOT IN (SELECT "id" FROM "admins");
UPDATE "content_blocks" SET "updatedById" = NULL
WHERE "updatedById" IS NOT NULL AND "updatedById" NOT IN (SELECT "id" FROM "admins");
UPDATE "content_revisions" SET "actorId" = NULL
WHERE "actorId" IS NOT NULL AND "actorId" NOT IN (SELECT "id" FROM "admins");
UPDATE "documents" SET "uploadedById" = NULL
WHERE "uploadedById" IS NOT NULL AND "uploadedById" NOT IN (SELECT "id" FROM "admins");
UPDATE "careers" SET "updatedById" = NULL
WHERE "updatedById" IS NOT NULL AND "updatedById" NOT IN (SELECT "id" FROM "admins");

-- CreateIndex
CREATE INDEX "audit_logs_actorId_createdAt_idx" ON "audit_logs"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_action_createdAt_idx" ON "audit_logs"("action", "createdAt");

-- CreateIndex
CREATE INDEX "event_changes_actorId_idx" ON "event_changes"("actorId");

-- CreateIndex
CREATE INDEX "inquiries_status_resolvedAt_idx" ON "inquiries"("status", "resolvedAt");

-- AddForeignKey
ALTER TABLE "event_changes" ADD CONSTRAINT "event_changes_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_blocks" ADD CONSTRAINT "content_blocks_publishedById_fkey" FOREIGN KEY ("publishedById") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_blocks" ADD CONSTRAINT "content_blocks_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_revisions" ADD CONSTRAINT "content_revisions_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "careers" ADD CONSTRAINT "careers_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

