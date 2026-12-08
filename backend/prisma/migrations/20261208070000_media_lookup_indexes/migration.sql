-- CreateIndex
CREATE INDEX "admission_campaigns_bannerUrl_idx" ON "admission_campaigns"("bannerUrl");

-- CreateIndex
CREATE INDEX "careers_publishedCoverImageUrl_idx" ON "careers"("publishedCoverImageUrl");

-- CreateIndex
CREATE INDEX "content_blocks_publishedMediaIds_idx" ON "content_blocks" USING GIN ("publishedMediaIds");

-- CreateIndex
CREATE INDEX "events_imageUrl_idx" ON "events"("imageUrl");

