import { AppError } from "../../middleware/errors.js";
import { runAuditedWrite } from "../auth/auditedWrite.js";
import { claimMediaImage } from "../media/imageReference.js";
import { CONTENT_CATALOG, CONTENT_SECTIONS, getBlockDefinition } from "./contentCatalog.js";
import { extractLocalMediaIds, validateStoredBlockData } from "./contentSchema.js";

const REVISIONS_PAGE_SIZE = 10;
const FORBIDDEN_MESSAGE = "Solo el rol administración puede gestionar el contenido institucional.";

export const canManageContent = (role) => role === "admin";
export const missingContentBlock = () =>
  new AppError(404, "CONTENT_BLOCK_NOT_FOUND", "Bloque de contenido no encontrado.");
const missingRevision = () =>
  new AppError(404, "REVISION_NOT_FOUND", "La revisión solicitada no existe.");
const contentConflict = () =>
  new AppError(
    409,
    "CONTENT_CONFLICT",
    "Este bloque fue modificado por otra sesión. Recarga los datos antes de continuar.",
  );

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function serializeBlock(definition, row, revisionCount = 0) {
  const isPublished = Boolean(row?.publishedData);
  const status = !row ? "default" : isPublished ? "published" : "draft";
  return {
    id: row?.id ?? null,
    key: definition.key,
    section: definition.section,
    sectionLabel: definition.sectionLabel,
    title: definition.title,
    description: definition.description,
    pages: definition.pages,
    status,
    isPublished,
    hasDraftChanges: row?.hasDraftChanges ?? false,
    version: row?.version ?? 0,
    publishedVersion: row?.publishedVersion ?? 0,
    publishedAt: row?.publishedAt ? row.publishedAt.toISOString() : null,
    publishedByName: row?.publishedByName ?? null,
    updatedAt: row?.updatedAt ? row.updatedAt.toISOString() : null,
    updatedByName: row?.updatedByName ?? null,
    draftData: row?.draftData ?? definition.defaultData,
    publishedData: row?.publishedData ?? null,
    defaultData: definition.defaultData,
    revisionCount,
  };
}

function serializeRevision(revision, currentPublishedVersion) {
  return {
    id: revision.id,
    revisionNumber: revision.revisionNumber,
    data: revision.data,
    summary: revision.summary,
    restoredFromRevision: revision.restoredFromRevision,
    actorName: revision.actorName,
    createdAt: revision.createdAt.toISOString(),
    isCurrentPublished: revision.revisionNumber === currentPublishedVersion,
  };
}

async function claimAllMedia(tx, mediaIds) {
  for (const id of mediaIds) {
    await claimMediaImage(tx, "/api/v1/media/" + id);
  }
}

async function lockBlockByKey(tx, key) {
  await tx.$queryRaw`SELECT id FROM content_blocks WHERE key = ${key} FOR UPDATE`;
  return tx.contentBlock.findUnique({ where: { key } });
}

function handleCreateRace(error) {
  if (error?.code === "P2002") throw contentConflict();
  throw error;
}

export function createContentRepository(db) {
  const audited = (actor, requestId, action, operation) =>
    runAuditedWrite(
      db,
      {
        actor,
        requestId,
        action,
        authorize: canManageContent,
        forbiddenMessage: FORBIDDEN_MESSAGE,
      },
      operation,
    );

  return {
    async getPublicBlocks() {
      const rows = await db.contentBlock.findMany({
        where: { publishedData: { not: null } },
        select: { key: true, publishedData: true, publishedAt: true },
      });
      const blocks = {};
      let latestPublishedAt = null;
      for (const row of rows) {
        if (!getBlockDefinition(row.key)) continue;
        blocks[row.key] = row.publishedData;
        if (row.publishedAt && (!latestPublishedAt || row.publishedAt > latestPublishedAt)) {
          latestPublishedAt = row.publishedAt;
        }
      }
      return {
        blocks,
        updatedAt: latestPublishedAt ? latestPublishedAt.toISOString() : null,
      };
    },

    async getPublicBlock(key) {
      const definition = getBlockDefinition(key);
      if (!definition) throw missingContentBlock();
      const row = await db.contentBlock.findUnique({
        where: { key },
        select: { key: true, publishedData: true, publishedVersion: true, publishedAt: true },
      });
      if (!row?.publishedData) throw missingContentBlock();
      return {
        key: row.key,
        data: row.publishedData,
        publishedVersion: row.publishedVersion,
        publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
      };
    },

    async listAdmin(section = "all") {
      const rows = await db.contentBlock.findMany({
        include: { _count: { select: { revisions: true } } },
      });
      const rowMap = new Map(rows.map((row) => [row.key, row]));
      const allItems = CONTENT_CATALOG.map((definition) => {
        const row = rowMap.get(definition.key) ?? null;
        return serializeBlock(definition, row, row?._count?.revisions ?? 0);
      });

      const counts = {
        all: allItems.length,
        published: 0,
        withDrafts: 0,
      };
      for (const item of CONTENT_SECTIONS) {
        if (item.id !== "all") counts[item.id] = 0;
      }
      for (const item of allItems) {
        if (item.section in counts) counts[item.section] += 1;
        if (item.isPublished) counts.published += 1;
        if (item.hasDraftChanges) counts.withDrafts += 1;
      }

      const items =
        section === "all" ? allItems : allItems.filter((item) => item.section === section);
      return { items, counts };
    },

    async getAdminBlock(key) {
      const definition = getBlockDefinition(key);
      if (!definition) throw missingContentBlock();
      const row = await db.contentBlock.findUnique({
        where: { key },
        include: { _count: { select: { revisions: true } } },
      });
      return serializeBlock(definition, row, row?._count?.revisions ?? 0);
    },

    saveDraft(actor, requestId, key, version, data) {
      const definition = getBlockDefinition(key);
      if (!definition) throw missingContentBlock();
      return audited(actor, requestId, "content.draft_saved", async (tx, admin) => {
        const mediaIds = extractLocalMediaIds(data);
        await claimAllMedia(tx, mediaIds);

        const existing = await lockBlockByKey(tx, key);
        if (!existing) {
          if (version !== 0) throw contentConflict();
          let created;
          try {
            created = await tx.contentBlock.create({
              data: {
                key,
                draftData: data,
                publishedData: null,
                publishedVersion: 0,
                hasDraftChanges: true,
                draftMediaIds: mediaIds,
                publishedMediaIds: [],
                version: 1,
                updatedById: admin.id,
                updatedByName: admin.name,
              },
            });
          } catch (error) {
            handleCreateRace(error);
          }
          return { result: serializeBlock(definition, created, 0), targetId: created.id };
        }

        if (existing.version !== version) throw contentConflict();
        const hasDraftChanges = existing.publishedData
          ? !deepEqual(data, existing.publishedData)
          : true;

        const updated = await tx.contentBlock.update({
          where: { id: existing.id },
          data: {
            draftData: data,
            draftMediaIds: mediaIds,
            hasDraftChanges,
            version: existing.version + 1,
            updatedById: admin.id,
            updatedByName: admin.name,
          },
          include: { _count: { select: { revisions: true } } },
        });
        return {
          result: serializeBlock(definition, updated, updated._count.revisions),
          targetId: updated.id,
        };
      });
    },

    publish(actor, requestId, key, version, data, summary) {
      const definition = getBlockDefinition(key);
      if (!definition) throw missingContentBlock();
      return audited(actor, requestId, "content.published", async (tx, admin) => {
        const existing = await lockBlockByKey(tx, key);
        const now = new Date();

        if (!existing) {
          if (version !== 0) throw contentConflict();
          const payload = data ?? definition.defaultData;
          const mediaIds = extractLocalMediaIds(payload);
          await claimAllMedia(tx, mediaIds);

          let created;
          try {
            created = await tx.contentBlock.create({
              data: {
                key,
                draftData: payload,
                publishedData: payload,
                publishedVersion: 1,
                hasDraftChanges: false,
                draftMediaIds: mediaIds,
                publishedMediaIds: mediaIds,
                version: 1,
                publishedAt: now,
                publishedById: admin.id,
                publishedByName: admin.name,
                updatedById: admin.id,
                updatedByName: admin.name,
              },
            });
          } catch (error) {
            handleCreateRace(error);
          }
          const revision = await tx.contentRevision.create({
            data: {
              blockId: created.id,
              revisionNumber: 1,
              data: payload,
              mediaIds,
              summary,
              actorId: admin.id,
              actorName: admin.name,
            },
          });
          return {
            result: {
              block: serializeBlock(definition, created, 1),
              revision: serializeRevision(revision, 1),
            },
            targetId: created.id,
          };
        }

        if (existing.version !== version) throw contentConflict();
        const payload = data ?? validateStoredBlockData(key, existing.draftData);
        const mediaIds = extractLocalMediaIds(payload);
        await claimAllMedia(tx, mediaIds);

        const nextPublishedVersion = existing.publishedVersion + 1;
        const updated = await tx.contentBlock.update({
          where: { id: existing.id },
          data: {
            draftData: payload,
            publishedData: payload,
            publishedVersion: nextPublishedVersion,
            hasDraftChanges: false,
            draftMediaIds: mediaIds,
            publishedMediaIds: mediaIds,
            version: existing.version + 1,
            publishedAt: now,
            publishedById: admin.id,
            publishedByName: admin.name,
            updatedById: admin.id,
            updatedByName: admin.name,
          },
        });
        const revision = await tx.contentRevision.create({
          data: {
            blockId: updated.id,
            revisionNumber: nextPublishedVersion,
            data: payload,
            mediaIds,
            summary,
            actorId: admin.id,
            actorName: admin.name,
          },
        });
        const revisionCount = await tx.contentRevision.count({ where: { blockId: updated.id } });
        return {
          result: {
            block: serializeBlock(definition, updated, revisionCount),
            revision: serializeRevision(revision, nextPublishedVersion),
          },
          targetId: updated.id,
        };
      });
    },

    discardDraft(actor, requestId, key, version) {
      const definition = getBlockDefinition(key);
      if (!definition) throw missingContentBlock();
      return audited(actor, requestId, "content.draft_discarded", async (tx, admin) => {
        const existing = await lockBlockByKey(tx, key);
        if (!existing) throw contentConflict();
        if (existing.version !== version) throw contentConflict();
        if (!existing.hasDraftChanges) {
          throw new AppError(409, "NO_DRAFT_CHANGES", "No hay cambios en borrador para descartar.");
        }

        const nextDraft = existing.publishedData ?? definition.defaultData;
        const nextMedia = existing.publishedData ? existing.publishedMediaIds : [];
        const updated = await tx.contentBlock.update({
          where: { id: existing.id },
          data: {
            draftData: nextDraft,
            draftMediaIds: nextMedia,
            hasDraftChanges: false,
            version: existing.version + 1,
            updatedById: admin.id,
            updatedByName: admin.name,
          },
          include: { _count: { select: { revisions: true } } },
        });
        return {
          result: serializeBlock(definition, updated, updated._count.revisions),
          targetId: updated.id,
        };
      });
    },

    async listRevisions(key, page = 1) {
      const definition = getBlockDefinition(key);
      if (!definition) throw missingContentBlock();
      const block = await db.contentBlock.findUnique({
        where: { key },
        select: { id: true, publishedVersion: true },
      });
      if (!block) {
        return {
          items: [],
          page,
          pageSize: REVISIONS_PAGE_SIZE,
          total: 0,
          totalPages: 0,
          hasMore: false,
        };
      }
      const skip = (page - 1) * REVISIONS_PAGE_SIZE;
      const [total, rows] = await Promise.all([
        db.contentRevision.count({ where: { blockId: block.id } }),
        db.contentRevision.findMany({
          where: { blockId: block.id },
          orderBy: { revisionNumber: "desc" },
          skip,
          take: REVISIONS_PAGE_SIZE,
        }),
      ]);
      const totalPages = total > 0 ? Math.ceil(total / REVISIONS_PAGE_SIZE) : 0;
      return {
        items: rows.map((row) => serializeRevision(row, block.publishedVersion)),
        page,
        pageSize: REVISIONS_PAGE_SIZE,
        total,
        totalPages,
        hasMore: page < totalPages,
      };
    },

    restoreRevision(actor, requestId, key, revisionNumber, version, summary) {
      const definition = getBlockDefinition(key);
      if (!definition) throw missingContentBlock();
      return audited(actor, requestId, "content.restored", async (tx, admin) => {
        const existing = await lockBlockByKey(tx, key);
        if (!existing) throw missingRevision();
        if (existing.version !== version) throw contentConflict();

        const target = await tx.contentRevision.findUnique({
          where: { blockId_revisionNumber: { blockId: existing.id, revisionNumber } },
        });
        if (!target) throw missingRevision();

        const payload = validateStoredBlockData(key, target.data);
        const mediaIds = extractLocalMediaIds(payload);
        await claimAllMedia(tx, mediaIds);

        const nextPublishedVersion = existing.publishedVersion + 1;
        const now = new Date();
        const updated = await tx.contentBlock.update({
          where: { id: existing.id },
          data: {
            draftData: payload,
            publishedData: payload,
            publishedVersion: nextPublishedVersion,
            hasDraftChanges: false,
            draftMediaIds: mediaIds,
            publishedMediaIds: mediaIds,
            version: existing.version + 1,
            publishedAt: now,
            publishedById: admin.id,
            publishedByName: admin.name,
            updatedById: admin.id,
            updatedByName: admin.name,
          },
        });
        const revision = await tx.contentRevision.create({
          data: {
            blockId: updated.id,
            revisionNumber: nextPublishedVersion,
            data: payload,
            mediaIds,
            summary: summary ?? `Restaurado desde la revisión #${target.revisionNumber}`,
            restoredFromRevision: target.revisionNumber,
            actorId: admin.id,
            actorName: admin.name,
          },
        });
        const revisionCount = await tx.contentRevision.count({ where: { blockId: updated.id } });
        return {
          result: {
            block: serializeBlock(definition, updated, revisionCount),
            revision: serializeRevision(revision, nextPublishedVersion),
          },
          targetId: updated.id,
        };
      });
    },
  };
}
