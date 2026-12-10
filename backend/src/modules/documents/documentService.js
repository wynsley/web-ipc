import { createHash, randomUUID } from "node:crypto";
import { AppError } from "../../middleware/errors.js";
import { getDocumentSlot } from "./documentCatalog.js";
import { canManageDocuments, missingDocumentSlot } from "./documentRepository.js";
import { DOCUMENT_MAX_BYTES, sanitizePdfFileName, validatePdfBuffer } from "./documentSchema.js";

function matchesEtag(header, etag) {
  if (!header) return false;
  return header
    .split(",")
    .map((part) => part.trim())
    .some((part) => part === "*" || part === etag || part === `W/${etag}`);
}

export function createDocumentService(repository, auth, storage) {
  function assertCanManage(actor) {
    if (!canManageDocuments(actor.admin.role)) {
      throw new AppError(
        403,
        "FORBIDDEN",
        "Solo el rol administración puede gestionar documentos PDF oficiales.",
      );
    }
  }

  // Tras confirmar el cambio en la base, borra el archivo que dejó de usarse.
  async function withFileCleanup(operation) {
    const { document, removedStorageKey } = await operation;
    if (removedStorageKey) await storage.remove(removedStorageKey).catch(() => {});
    return document;
  }

  return {
    assertCanManage,
    getPublicDocuments: () => repository.getPublicDocuments(),
    listAdmin: (category) => repository.listAdmin(category),
    updateMetadata: (actor, requestId, slotKey, version, changes) =>
      repository.updateMetadata(actor, requestId, slotKey, version, changes),
    publish: (actor, requestId, slotKey, version) =>
      withFileCleanup(repository.publish(actor, requestId, slotKey, version)),
    unpublish: (actor, requestId, slotKey, version) =>
      withFileCleanup(repository.unpublish(actor, requestId, slotKey, version)),
    discardPending: (actor, requestId, slotKey, version) =>
      withFileCleanup(repository.discardPending(actor, requestId, slotKey, version)),

    async upload(actor, requestId, slotKey, file) {
      assertCanManage(actor);
      if (!getDocumentSlot(slotKey)) throw missingDocumentSlot();
      if (!(file instanceof File) || !file.size || file.size > DOCUMENT_MAX_BYTES) {
        throw new AppError(
          422,
          "INVALID_DOCUMENT",
          "Selecciona un archivo PDF válido de hasta 10 MB.",
        );
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      validatePdfBuffer(buffer);
      const sha256 = createHash("sha256").update(buffer).digest("hex");
      const fileName = sanitizePdfFileName(file.name, slotKey);
      const storageKey = `${randomUUID()}.pdf`;

      await storage.write(storageKey, buffer);
      let outcome;
      try {
        outcome = await repository.upsertUpload(actor, requestId, slotKey, {
          fileName,
          storageKey,
          sizeBytes: buffer.length,
          sha256,
        });
      } catch (error) {
        await storage.remove(storageKey).catch(() => {});
        throw error;
      }
      if (outcome.replacedStorageKey) {
        await storage.remove(outcome.replacedStorageKey).catch(() => {});
      }
      return outcome.document;
    },

    async removeDraft(actor, requestId, slotKey, version) {
      assertCanManage(actor);
      const { removedStorageKey } = await repository.removeDraft(
        actor,
        requestId,
        slotKey,
        version,
      );
      if (removedStorageKey) {
        await storage.remove(removedStorageKey).catch(() => {});
      }
    },

    async readFile(slotKey, accessToken, ifNoneMatch, { pending = false } = {}) {
      if (!getDocumentSlot(slotKey)) throw missingDocumentSlot();
      const doc = await repository.findBySlot(slotKey);
      if (!doc) throw missingDocumentSlot();
      if (pending && !doc.pendingStorageKey) throw missingDocumentSlot();

      // La versión pendiente solo la ve administración, como un borrador.
      const isPublic = doc.published && !pending;
      if (!isPublic) {
        if (!accessToken) throw missingDocumentSlot();
        const actor = await auth.authenticate(accessToken);
        if (!canManageDocuments(actor.admin.role)) throw missingDocumentSlot();
      }

      const fileName = pending ? doc.pendingFileName : doc.fileName;
      const etag = `"${doc.sha256}"`;
      if (isPublic && matchesEtag(ifNoneMatch, etag)) {
        return { isPublic, etag, fileName, notModified: true, data: null };
      }

      const data = await storage.read(pending ? doc.pendingStorageKey : doc.storageKey);
      if (!data) throw missingDocumentSlot();
      return { isPublic, etag, fileName, notModified: false, data };
    },
  };
}
