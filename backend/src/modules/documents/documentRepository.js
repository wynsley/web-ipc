import { AppError } from "../../middleware/errors.js";
import { runAuditedWrite } from "../auth/auditedWrite.js";
import { DOCUMENT_SLOTS, getDocumentSlot } from "./documentCatalog.js";

const FORBIDDEN_MESSAGE = "Solo el rol administración puede gestionar documentos PDF oficiales.";

export const canManageDocuments = (role) => role === "admin";
export const missingDocumentSlot = () =>
  new AppError(404, "DOCUMENT_NOT_FOUND", "Documento no encontrado.");
const documentConflict = () =>
  new AppError(
    409,
    "DOCUMENT_CONFLICT",
    "Este documento cambió en otra sesión. Recarga la lista antes de continuar.",
  );

const publishedDocument = (message) => new AppError(409, "DOCUMENT_PUBLISHED", message);

function serializeDocument(slot, row) {
  const hasFile = Boolean(row);
  const status = !row ? "missing" : row.published ? "published" : "draft";
  return {
    id: row?.id ?? null,
    slotKey: slot.slotKey,
    category: slot.category,
    categoryLabel: slot.categoryLabel,
    careerSlug: slot.careerSlug,
    careerLabel: slot.careerLabel,
    pageLabel: slot.pageLabel,
    status,
    hasFile,
    published: row?.published ?? false,
    title: row?.title ?? slot.defaultTitle,
    description: row?.description ?? slot.defaultDescription,
    defaultTitle: slot.defaultTitle,
    defaultDescription: slot.defaultDescription,
    fileName: row?.fileName ?? null,
    sizeBytes: row?.sizeBytes ?? null,
    sha256: row?.sha256 ?? null,
    fileUrl: row ? `/api/v1/documents/${slot.slotKey}/file` : null,
    version: row?.version ?? 0,
    publishedAt: row?.publishedAt ? row.publishedAt.toISOString() : null,
    uploadedByName: row?.uploadedByName ?? null,
    updatedAt: row?.updatedAt ? row.updatedAt.toISOString() : null,
  };
}

async function lockBySlot(tx, slotKey) {
  await tx.$queryRaw`SELECT id FROM documents WHERE "slotKey" = ${slotKey} FOR UPDATE`;
  return tx.document.findUnique({ where: { slotKey } });
}

export function createDocumentRepository(db) {
  const audited = (actor, requestId, action, operation) =>
    runAuditedWrite(
      db,
      {
        actor,
        requestId,
        action,
        authorize: canManageDocuments,
        forbiddenMessage: FORBIDDEN_MESSAGE,
      },
      operation,
    );

  return {
    async getPublicDocuments() {
      const rows = await db.document.findMany({
        where: { published: true },
        select: {
          slotKey: true,
          title: true,
          description: true,
          fileName: true,
          sizeBytes: true,
          publishedAt: true,
          updatedAt: true,
        },
      });
      const documents = {};
      for (const row of rows) {
        if (!getDocumentSlot(row.slotKey)) continue;
        documents[row.slotKey] = {
          slotKey: row.slotKey,
          title: row.title,
          description: row.description,
          fileName: row.fileName,
          sizeBytes: row.sizeBytes,
          fileUrl: `/api/v1/documents/${row.slotKey}/file`,
          publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
          updatedAt: row.updatedAt.toISOString(),
        };
      }
      return { documents };
    },

    findBySlot(slotKey) {
      return db.document.findUnique({ where: { slotKey } });
    },

    async listAdmin(category = "all") {
      const rows = await db.document.findMany();
      const rowMap = new Map(rows.map((row) => [row.slotKey, row]));
      const allItems = DOCUMENT_SLOTS.map((slot) =>
        serializeDocument(slot, rowMap.get(slot.slotKey) ?? null),
      );
      const counts = {
        all: allItems.length,
        careers: 0,
        alumni: 0,
        published: 0,
        drafts: 0,
        missing: 0,
      };
      for (const item of allItems) {
        if (item.category in counts) counts[item.category] += 1;
        if (item.status === "published") counts.published += 1;
        else if (item.status === "draft") counts.drafts += 1;
        else counts.missing += 1;
      }
      const items =
        category === "all" ? allItems : allItems.filter((item) => item.category === category);
      return { items, counts };
    },

    upsertUpload(actor, requestId, slotKey, { fileName, storageKey, sizeBytes, sha256 }) {
      const slot = getDocumentSlot(slotKey);
      if (!slot) throw missingDocumentSlot();
      return audited(actor, requestId, "document.uploaded", async (tx, admin) => {
        const existing = await lockBySlot(tx, slotKey);
        if (!existing) {
          let created;
          try {
            created = await tx.document.create({
              data: {
                slotKey,
                title: slot.defaultTitle,
                description: slot.defaultDescription,
                fileName,
                storageKey,
                sizeBytes,
                sha256,
                published: false,
                version: 1,
                uploadedById: admin.id,
                uploadedByName: admin.name,
              },
            });
          } catch (error) {
            if (error?.code === "P2002") throw documentConflict();
            throw error;
          }
          return {
            result: { document: serializeDocument(slot, created), replacedStorageKey: null },
            targetId: created.id,
          };
        }

        // Un PDF publicado no se sobrescribe en vivo: primero se retira a borrador.
        if (existing.published)
          throw publishedDocument("Retira el documento a borrador antes de reemplazar el PDF.");

        const updated = await tx.document.update({
          where: { id: existing.id },
          data: {
            fileName,
            storageKey,
            sizeBytes,
            sha256,
            version: existing.version + 1,
            uploadedById: admin.id,
            uploadedByName: admin.name,
          },
        });
        return {
          result: {
            document: serializeDocument(slot, updated),
            replacedStorageKey: existing.storageKey,
          },
          targetId: updated.id,
        };
      });
    },

    updateMetadata(actor, requestId, slotKey, version, { title, description }) {
      const slot = getDocumentSlot(slotKey);
      if (!slot) throw missingDocumentSlot();
      return audited(actor, requestId, "document.edited", async (tx) => {
        const existing = await lockBySlot(tx, slotKey);
        if (!existing) throw missingDocumentSlot();
        if (existing.version !== version) throw documentConflict();
        const updated = await tx.document.update({
          where: { id: existing.id },
          data: { title, description, version: existing.version + 1 },
        });
        return { result: serializeDocument(slot, updated), targetId: updated.id };
      });
    },

    publish(actor, requestId, slotKey, version) {
      const slot = getDocumentSlot(slotKey);
      if (!slot) throw missingDocumentSlot();
      return audited(actor, requestId, "document.published", async (tx) => {
        const existing = await lockBySlot(tx, slotKey);
        if (!existing) throw missingDocumentSlot();
        if (existing.version !== version) throw documentConflict();
        if (existing.published) {
          throw new AppError(409, "DOCUMENT_ALREADY_PUBLISHED", "El documento ya está publicado.");
        }
        const updated = await tx.document.update({
          where: { id: existing.id },
          data: { published: true, publishedAt: new Date(), version: existing.version + 1 },
        });
        return { result: serializeDocument(slot, updated), targetId: updated.id };
      });
    },

    unpublish(actor, requestId, slotKey, version) {
      const slot = getDocumentSlot(slotKey);
      if (!slot) throw missingDocumentSlot();
      return audited(actor, requestId, "document.unpublished", async (tx) => {
        const existing = await lockBySlot(tx, slotKey);
        if (!existing) throw missingDocumentSlot();
        if (existing.version !== version) throw documentConflict();
        if (!existing.published) {
          throw new AppError(409, "DOCUMENT_NOT_PUBLISHED", "El documento ya está en borrador.");
        }
        const updated = await tx.document.update({
          where: { id: existing.id },
          data: { published: false, version: existing.version + 1 },
        });
        return { result: serializeDocument(slot, updated), targetId: updated.id };
      });
    },

    removeDraft(actor, requestId, slotKey, version) {
      const slot = getDocumentSlot(slotKey);
      if (!slot) throw missingDocumentSlot();
      return audited(actor, requestId, "document.deleted", async (tx) => {
        const existing = await lockBySlot(tx, slotKey);
        if (!existing) throw missingDocumentSlot();
        if (existing.version !== version) throw documentConflict();
        if (existing.published) {
          throw publishedDocument("Retira el documento a borrador antes de eliminarlo.");
        }
        await tx.document.delete({ where: { id: existing.id } });
        return { result: { removedStorageKey: existing.storageKey }, targetId: existing.id };
      });
    },
  };
}
