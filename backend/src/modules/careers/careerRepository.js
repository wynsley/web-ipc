import { AppError } from "../../middleware/errors.js";
import { runAuditedWrite } from "../auth/auditedWrite.js";
import { claimMediaImage } from "../media/imageReference.js";
import { CAREER_CATALOG, getCareerDefinition } from "./careerCatalog.js";
import { careerDataSchema } from "./careerSchema.js";

const FORBIDDEN_MESSAGE = "Solo el rol administración puede gestionar la oferta de carreras.";

export const canManageCareers = (role) => role === "admin";
export const missingCareer = () => new AppError(404, "CAREER_NOT_FOUND", "Carrera no encontrada.");
const careerConflict = () =>
  new AppError(
    409,
    "CAREER_CONFLICT",
    "Esta carrera fue modificada en otra sesión. Recarga los datos antes de continuar.",
  );

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function serializeCareer(definition, row) {
  const status = !row ? "default" : row.published ? "published" : "draft";
  return {
    id: row?.id ?? null,
    slug: definition.slug,
    routePath: definition.routePath,
    status,
    published: row?.published ?? false,
    hasDraftChanges: row?.hasDraftChanges ?? false,
    version: row?.version ?? 0,
    publishedAt: row?.publishedAt ? row.publishedAt.toISOString() : null,
    updatedAt: row?.updatedAt ? row.updatedAt.toISOString() : null,
    updatedByName: row?.updatedByName ?? null,
    draftData: row?.draftData ?? definition.defaultData,
    publishedData: row?.publishedData ?? null,
    defaultData: definition.defaultData,
  };
}

async function lockBySlug(tx, slug) {
  await tx.$queryRaw`SELECT id FROM careers WHERE slug = ${slug} FOR UPDATE`;
  return tx.career.findUnique({ where: { slug } });
}

function summaryFields(data) {
  return {
    title: data.title,
    shortSummary: data.shortSummary,
    duration: data.duration,
    modality: data.modality,
    degreeTitle: data.degreeTitle,
    coverImageUrl: data.coverImageUrl || null,
  };
}

export function createCareerRepository(db) {
  const audited = (actor, requestId, action, operation) =>
    runAuditedWrite(
      db,
      {
        actor,
        requestId,
        action,
        authorize: canManageCareers,
        forbiddenMessage: FORBIDDEN_MESSAGE,
      },
      operation,
    );

  return {
    async getPublicCareers() {
      const rows = await db.career.findMany({
        where: { published: true, publishedData: { not: null } },
        select: { slug: true, publishedData: true, publishedAt: true },
      });
      const careers = {};
      for (const row of rows) {
        if (!getCareerDefinition(row.slug)) continue;
        careers[row.slug] = row.publishedData;
      }
      return { careers };
    },

    async getPublicCareer(slug) {
      if (!getCareerDefinition(slug)) throw missingCareer();
      const row = await db.career.findUnique({
        where: { slug },
        select: { slug: true, published: true, publishedData: true, publishedAt: true },
      });
      if (!row?.published || !row.publishedData) throw missingCareer();
      return {
        slug: row.slug,
        data: row.publishedData,
        publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
      };
    },

    async listAdmin() {
      const rows = await db.career.findMany();
      const rowMap = new Map(rows.map((row) => [row.slug, row]));
      const items = CAREER_CATALOG.map((definition) =>
        serializeCareer(definition, rowMap.get(definition.slug) ?? null),
      );
      const counts = {
        all: items.length,
        published: items.filter((item) => item.published).length,
        withDrafts: items.filter((item) => item.hasDraftChanges).length,
      };
      return { items, counts };
    },

    async getAdminCareer(slug) {
      const definition = getCareerDefinition(slug);
      if (!definition) throw missingCareer();
      const row = await db.career.findUnique({ where: { slug } });
      return serializeCareer(definition, row);
    },

    saveDraft(actor, requestId, slug, version, data) {
      const definition = getCareerDefinition(slug);
      if (!definition) throw missingCareer();
      return audited(actor, requestId, "career.draft_saved", async (tx, admin) => {
        if (data.coverImageUrl) await claimMediaImage(tx, data.coverImageUrl);
        const existing = await lockBySlug(tx, slug);

        if (!existing) {
          if (version !== 0) throw careerConflict();
          let created;
          try {
            created = await tx.career.create({
              data: {
                slug,
                ...summaryFields(data),
                draftData: data,
                publishedData: null,
                hasDraftChanges: true,
                published: false,
                version: 1,
                updatedById: admin.id,
                updatedByName: admin.name,
              },
            });
          } catch (error) {
            if (error?.code === "P2002") throw careerConflict();
            throw error;
          }
          return { result: serializeCareer(definition, created), targetId: created.id };
        }

        if (existing.version !== version) throw careerConflict();
        const hasDraftChanges = existing.publishedData
          ? !deepEqual(data, existing.publishedData)
          : true;

        const updated = await tx.career.update({
          where: { id: existing.id },
          data: {
            ...summaryFields(data),
            draftData: data,
            hasDraftChanges,
            version: existing.version + 1,
            updatedById: admin.id,
            updatedByName: admin.name,
          },
        });
        return { result: serializeCareer(definition, updated), targetId: updated.id };
      });
    },

    publish(actor, requestId, slug, version, data) {
      const definition = getCareerDefinition(slug);
      if (!definition) throw missingCareer();
      return audited(actor, requestId, "career.published", async (tx, admin) => {
        const existing = await lockBySlug(tx, slug);
        const now = new Date();

        if (!existing) {
          if (version !== 0) throw careerConflict();
          const payload = data ?? definition.defaultData;
          if (payload.coverImageUrl) await claimMediaImage(tx, payload.coverImageUrl);
          let created;
          try {
            created = await tx.career.create({
              data: {
                slug,
                ...summaryFields(payload),
                publishedCoverImageUrl: payload.coverImageUrl || null,
                draftData: payload,
                publishedData: payload,
                hasDraftChanges: false,
                published: true,
                publishedAt: now,
                version: 1,
                updatedById: admin.id,
                updatedByName: admin.name,
              },
            });
          } catch (error) {
            if (error?.code === "P2002") throw careerConflict();
            throw error;
          }
          return { result: serializeCareer(definition, created), targetId: created.id };
        }

        if (existing.version !== version) throw careerConflict();
        const payload = data ?? careerDataSchema.parse(existing.draftData);
        if (payload.coverImageUrl) await claimMediaImage(tx, payload.coverImageUrl);

        const updated = await tx.career.update({
          where: { id: existing.id },
          data: {
            ...summaryFields(payload),
            publishedCoverImageUrl: payload.coverImageUrl || null,
            draftData: payload,
            publishedData: payload,
            hasDraftChanges: false,
            published: true,
            publishedAt: now,
            version: existing.version + 1,
            updatedById: admin.id,
            updatedByName: admin.name,
          },
        });
        return { result: serializeCareer(definition, updated), targetId: updated.id };
      });
    },

    discardDraft(actor, requestId, slug, version) {
      const definition = getCareerDefinition(slug);
      if (!definition) throw missingCareer();
      return audited(actor, requestId, "career.draft_discarded", async (tx, admin) => {
        const existing = await lockBySlug(tx, slug);
        if (!existing || existing.version !== version) throw careerConflict();
        if (!existing.hasDraftChanges) {
          throw new AppError(409, "NO_DRAFT_CHANGES", "No hay cambios en borrador para descartar.");
        }
        const nextDraft = existing.publishedData ?? definition.defaultData;
        const updated = await tx.career.update({
          where: { id: existing.id },
          data: {
            ...summaryFields(nextDraft),
            draftData: nextDraft,
            hasDraftChanges: false,
            version: existing.version + 1,
            updatedById: admin.id,
            updatedByName: admin.name,
          },
        });
        return { result: serializeCareer(definition, updated), targetId: updated.id };
      });
    },
  };
}
