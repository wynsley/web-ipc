-- CreateTable
CREATE TABLE "content_blocks" (
    "id" UUID NOT NULL,
    "key" VARCHAR(64) NOT NULL,
    "draftData" JSONB NOT NULL,
    "publishedData" JSONB,
    "publishedVersion" INTEGER NOT NULL DEFAULT 0,
    "hasDraftChanges" BOOLEAN NOT NULL DEFAULT false,
    "draftMediaIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "publishedMediaIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMPTZ(3),
    "publishedById" UUID,
    "publishedByName" VARCHAR(100),
    "updatedById" UUID,
    "updatedByName" VARCHAR(100),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "content_blocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_revisions" (
    "id" UUID NOT NULL,
    "blockId" UUID NOT NULL,
    "revisionNumber" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    "mediaIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "summary" VARCHAR(300),
    "restoredFromRevision" INTEGER,
    "actorId" UUID,
    "actorName" VARCHAR(100) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_revisions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "content_blocks_key_key" ON "content_blocks"("key");

-- CreateIndex
CREATE INDEX "content_blocks_updatedAt_idx" ON "content_blocks"("updatedAt");

-- CreateIndex
CREATE INDEX "content_revisions_blockId_createdAt_idx" ON "content_revisions"("blockId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "content_revisions_blockId_revisionNumber_key" ON "content_revisions"("blockId", "revisionNumber");

-- AddForeignKey
ALTER TABLE "content_revisions" ADD CONSTRAINT "content_revisions_blockId_fkey" FOREIGN KEY ("blockId") REFERENCES "content_blocks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
