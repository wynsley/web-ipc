import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { isCampaignExpired } from "./admissionCampaignPolicy.js";

export function createAdmissionCampaignMaintenanceService(db) {
  return {
    async closeExpired(now = new Date()) {
      const candidates = await db.admissionCampaign.findMany({
        where: { status: "published", examDate: { not: null } },
        select: { id: true, status: true, examDate: true },
      });
      const expiredIds = candidates
        .filter((campaign) => isCampaignExpired(campaign, now))
        .map((campaign) => campaign.id);

      if (!expiredIds.length) return { finished: 0 };

      const runId = "job:" + randomUUID();
      const finished = await db.$transaction(async (tx) => {
        let count = 0;
        for (const id of expiredIds) {
          // SKIP LOCKED: si otra petición ya la está cerrando, no esperar.
          const locked = await tx.$queryRaw`
            SELECT id FROM admission_campaigns WHERE id = ${id}::uuid FOR UPDATE SKIP LOCKED`;
          if (!locked.length) continue;
          const current = await tx.admissionCampaign.findUnique({
            where: { id },
            select: { id: true, status: true, examDate: true },
          });
          if (!isCampaignExpired(current, now)) continue;
          await tx.admissionCampaign.update({
            where: { id },
            data: {
              pendingChanges: Prisma.DbNull,
              pendingBannerUrl: null,
              status: "finished",
              published: false,
              finishedAt: now,
              version: { increment: 1 },
            },
          });
          await tx.auditLog.create({
            data: {
              action: "admission.campaign_auto_finished",
              actorId: null,
              targetId: id,
              requestId: runId,
            },
          });
          count++;
        }
        return count;
      });

      return { finished };
    },
  };
}
