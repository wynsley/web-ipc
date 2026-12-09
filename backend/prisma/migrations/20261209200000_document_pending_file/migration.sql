-- Nueva versión de un PDF publicado, pendiente de publicar.
ALTER TABLE "documents" ADD COLUMN "pendingFileName" VARCHAR(160),
ADD COLUMN "pendingStorageKey" VARCHAR(80),
ADD COLUMN "pendingSizeBytes" INTEGER,
ADD COLUMN "pendingSha256" CHAR(64);

CREATE UNIQUE INDEX "documents_pendingStorageKey_key" ON "documents"("pendingStorageKey");
