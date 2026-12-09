import { Prisma } from "@prisma/client";

const DAY_MS = 86400000;
const hasPending = { not: Prisma.DbNull };

// Cada rol solo recibe los contadores de las áreas que puede abrir.
export const dashboardAreasForRole = (role) => ({
  site: role === "admin",
  admissions: role === "admin" || role === "admissions",
  events: role === "admin" || role === "events",
});

export function createDashboardRepository(db) {
  async function admissionCounts(now) {
    const [inquiriesNew, inquiriesOverdue, campaignDraft, campaignPending] = await Promise.all([
      db.inquiry.count({ where: { status: "new" } }),
      db.inquiry.count({
        where: { status: "new", createdAt: { lt: new Date(now.getTime() - DAY_MS) } },
      }),
      db.admissionCampaign.count({ where: { status: "draft" } }),
      db.admissionCampaign.count({
        where: { status: "published", pendingChanges: hasPending },
      }),
    ]);
    return { inquiriesNew, inquiriesOverdue, campaignDraft, campaignPending };
  }

  async function eventCounts(now) {
    const weekEnd = new Date(now.getTime() + 7 * DAY_MS);
    const [eventsDraft, eventsPending, eventsThisWeek] = await Promise.all([
      db.event.count({ where: { published: false, startsAt: { gte: now } } }),
      db.event.count({ where: { published: true, pendingChanges: hasPending } }),
      db.event.count({
        where: {
          published: true,
          status: { not: "cancelled" },
          startsAt: { gte: now, lt: weekEnd },
        },
      }),
    ]);
    return { eventsDraft, eventsPending, eventsThisWeek };
  }

  async function siteCounts() {
    const [contentDrafts, careerDrafts, documentsPending, mediaUnused] = await Promise.all([
      db.contentBlock.count({ where: { hasDraftChanges: true } }),
      db.career.count({ where: { hasDraftChanges: true } }),
      db.document.count({
        where: { OR: [{ pendingStorageKey: { not: null } }, { published: false }] },
      }),
      db.image.count({ where: { orphanedAt: { not: null }, deletedAt: null } }),
    ]);
    return { contentDrafts, careerDrafts, documentsPending, mediaUnused };
  }

  return {
    async getPending(role, now = new Date()) {
      const areas = dashboardAreasForRole(role);
      const parts = await Promise.all([
        areas.admissions ? admissionCounts(now) : {},
        areas.events ? eventCounts(now) : {},
        areas.site ? siteCounts() : {},
      ]);
      return Object.assign({}, ...parts);
    },
  };
}
