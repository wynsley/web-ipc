-- CreateTable
CREATE TABLE "documents" (
    "id" UUID NOT NULL,
    "slotKey" VARCHAR(64) NOT NULL,
    "title" VARCHAR(140) NOT NULL,
    "description" VARCHAR(400) NOT NULL,
    "fileName" VARCHAR(160) NOT NULL,
    "storageKey" VARCHAR(80) NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "sha256" CHAR(64) NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMPTZ(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "uploadedById" UUID,
    "uploadedByName" VARCHAR(100) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "careers" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(64) NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "shortSummary" VARCHAR(500) NOT NULL,
    "duration" VARCHAR(60) NOT NULL,
    "modality" VARCHAR(60) NOT NULL,
    "degreeTitle" VARCHAR(120) NOT NULL,
    "coverImageUrl" VARCHAR(2048),
    "draftData" JSONB NOT NULL,
    "publishedData" JSONB,
    "hasDraftChanges" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMPTZ(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "updatedById" UUID,
    "updatedByName" VARCHAR(100),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "careers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "documents_slotKey_key" ON "documents"("slotKey");

-- CreateIndex
CREATE UNIQUE INDEX "documents_storageKey_key" ON "documents"("storageKey");

-- CreateIndex
CREATE INDEX "documents_published_updatedAt_idx" ON "documents"("published", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "careers_slug_key" ON "careers"("slug");

-- CreateIndex
CREATE INDEX "careers_published_slug_idx" ON "careers"("published", "slug");
