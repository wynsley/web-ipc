import { recordAudit } from "../audit/auditRepository.js";
import { isCampaignExpired } from "../admissions/admissionCampaignPolicy.js";

export function createImageRepository(db) {
  return {
    create(id, storageKey, actorId, requestId) {
      return db.$transaction(async (tx) => {
        const image = await tx.image.create({
          data: { id, storageKey, orphanedAt: new Date() },
          select: { id: true },
        });
        await recordAudit(tx, "image.uploaded", actorId, image.id, requestId);
        return image;
      });
    },
    async isPublished(id) {
      const mediaUrl = "/api/v1/media/" + id;
      const [event, campaign] = await Promise.all([
        db.event.findFirst({
          where: { imageUrl: mediaUrl, published: true },
          select: { id: true },
        }),
        db.admissionCampaign.findFirst({
          where: { bannerUrl: mediaUrl, status: "published" },
          select: { id: true, status: true, examDate: true },
        }),
      ]);
      const activeCampaign = Boolean(campaign && !isCampaignExpired(campaign));
      return Boolean(event || activeCampaign);
    },
    findById(id) {
      return db.image.findUnique({
        where: { id },
        select: { data: true, storageKey: true, deletedAt: true },
      });
    },
  };
}
