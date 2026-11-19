-- CreateTable
CREATE TABLE "admission_campaigns" (
    "id" UUID NOT NULL,
    "eyebrow" VARCHAR(80) NOT NULL,
    "title" VARCHAR(140) NOT NULL,
    "examDateLabel" VARCHAR(80) NOT NULL,
    "introduction" VARCHAR(400) NOT NULL,
    "description" VARCHAR(1000) NOT NULL,
    "guidanceTitle" VARCHAR(120) NOT NULL,
    "guidance" VARCHAR(400) NOT NULL,
    "ctaLabel" VARCHAR(60) NOT NULL,
    "bannerUrl" VARCHAR(2048),
    "bannerAlt" VARCHAR(200) NOT NULL DEFAULT '',
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMPTZ(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "admission_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "admission_campaigns_published_updatedAt_idx" ON "admission_campaigns"("published", "updatedAt");
