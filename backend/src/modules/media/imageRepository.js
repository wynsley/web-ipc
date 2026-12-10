import { recordAudit } from "../audit/auditRepository.js";
import { isCampaignExpired } from "../admissions/admissionCampaignPolicy.js";
import { getBlockDefinition } from "../content/contentCatalog.js";

const LIBRARY_PAGE_SIZE = 12;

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
    async list(page = 1) {
      const where = { deletedAt: null };
      const skip = (page - 1) * LIBRARY_PAGE_SIZE;
      const [total, rows] = await Promise.all([
        db.image.count({ where }),
        db.image.findMany({
          where,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip,
          take: LIBRARY_PAGE_SIZE,
          select: { id: true, createdAt: true },
        }),
      ]);

      const totalPages = total > 0 ? Math.ceil(total / LIBRARY_PAGE_SIZE) : 0;
      if (!rows.length) {
        return {
          items: [],
          page,
          pageSize: LIBRARY_PAGE_SIZE,
          total,
          totalPages,
          hasMore: false,
        };
      }

      const ids = rows.map((row) => row.id);
      const urls = ids.map((id) => "/api/v1/media/" + id);

      const [events, campaigns, blocks, careers] = await Promise.all([
        db.event.findMany({
          where: { imageUrl: { in: urls } },
          select: { id: true, title: true, imageUrl: true, published: true },
        }),
        db.admissionCampaign.findMany({
          where: { bannerUrl: { in: urls } },
          select: { id: true, eyebrow: true, bannerUrl: true, status: true, examDate: true },
        }),
        db.contentBlock.findMany({
          where: {
            OR: [{ draftMediaIds: { hasSome: ids } }, { publishedMediaIds: { hasSome: ids } }],
          },
          select: { key: true, draftMediaIds: true, publishedMediaIds: true },
        }),
        db.career.findMany({
          where: {
            OR: [{ coverImageUrl: { in: urls } }, { publishedCoverImageUrl: { in: urls } }],
          },
          select: {
            title: true,
            coverImageUrl: true,
            publishedCoverImageUrl: true,
            published: true,
          },
        }),
      ]);

      const usageMap = new Map(ids.map((id) => [id, { isPublished: false, usages: [] }]));

      for (const event of events) {
        const id = event.imageUrl?.split("/").pop();
        const entry = usageMap.get(id);
        if (!entry) continue;
        if (event.published) entry.isPublished = true;
        entry.usages.push({ type: "event", label: event.title });
      }

      for (const campaign of campaigns) {
        const id = campaign.bannerUrl?.split("/").pop();
        const entry = usageMap.get(id);
        if (!entry) continue;
        if (campaign.status === "published" && !isCampaignExpired(campaign)) {
          entry.isPublished = true;
        }
        entry.usages.push({ type: "campaign", label: campaign.eyebrow });
      }

      for (const block of blocks) {
        const label = getBlockDefinition(block.key)?.title ?? block.key;
        const referenced = new Set([...block.draftMediaIds, ...block.publishedMediaIds]);
        for (const id of referenced) {
          const entry = usageMap.get(id);
          if (!entry) continue;
          if (block.publishedMediaIds.includes(id)) entry.isPublished = true;
          entry.usages.push({ type: "content", label });
        }
      }

      for (const career of careers) {
        const draftId = career.coverImageUrl?.split("/").pop();
        const publishedId = career.published
          ? career.publishedCoverImageUrl?.split("/").pop()
          : undefined;
        for (const id of new Set([draftId, publishedId])) {
          const entry = usageMap.get(id);
          if (!entry) continue;
          if (id === publishedId) entry.isPublished = true;
          entry.usages.push({ type: "career", label: career.title });
        }
      }

      return {
        items: rows.map((row) => {
          const info = usageMap.get(row.id);
          return {
            id: row.id,
            imageUrl: "/api/v1/media/" + row.id,
            createdAt: row.createdAt.toISOString(),
            isPublished: info.isPublished,
            usageCount: info.usages.length,
            usages: info.usages,
          };
        }),
        page,
        pageSize: LIBRARY_PAGE_SIZE,
        total,
        totalPages,
        hasMore: page < totalPages,
      };
    },
    // Una sola consulta (una conexión del pool) por imagen; usa los índices de
    // events.imageUrl, admission_campaigns.bannerUrl, careers.publishedCoverImageUrl
    // y el GIN de content_blocks.publishedMediaIds.
    async isPublished(id) {
      const mediaUrl = "/api/v1/media/" + id;
      const [row] = await db.$queryRaw`
        SELECT
          EXISTS (SELECT 1 FROM events WHERE "imageUrl" = ${mediaUrl} AND published) AS "event",
          EXISTS (
            SELECT 1 FROM content_blocks WHERE "publishedMediaIds" @> ARRAY[${id}]::text[]
          ) AS "contentBlock",
          EXISTS (
            SELECT 1 FROM careers WHERE "publishedCoverImageUrl" = ${mediaUrl} AND published
          ) AS "career",
          (
            SELECT "examDate" FROM admission_campaigns
            WHERE "bannerUrl" = ${mediaUrl} AND status = 'published'
            LIMIT 1
          ) AS "campaignExamDate"`;
      if (row.event || row.contentBlock || row.career) return true;
      if (!row.campaignExamDate) return false;
      return !isCampaignExpired({ status: "published", examDate: row.campaignExamDate });
    },
    findById(id) {
      return db.image.findUnique({
        where: { id },
        select: { data: true, storageKey: true, deletedAt: true },
      });
    },
  };
}
