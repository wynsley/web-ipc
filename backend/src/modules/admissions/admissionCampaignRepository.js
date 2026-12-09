import { Prisma } from "@prisma/client";
import { AppError } from "../../middleware/errors.js";
import { pickPending, revivePending } from "../drafts/pendingChanges.js";
import { runAuditedWrite } from "../auth/auditedWrite.js";
import { claimMediaImage } from "../media/imageReference.js";
import { createAdmissionCampaignMaintenanceService } from "./admissionCampaignMaintenanceService.js";
import {
  assertValidExamDate,
  campaignAlreadyOpen,
  campaignFinishedError,
  formatExamDateLabel,
  isCampaignExpired,
} from "./admissionCampaignPolicy.js";

const historyPageSize = 10;

const publicSelect = {
  id: true,
  eyebrow: true,
  title: true,
  examDate: true,
  examDateLabel: true,
  introduction: true,
  description: true,
  guidanceTitle: true,
  guidance: true,
  ctaLabel: true,
  bannerUrl: true,
  bannerAlt: true,
  publishedAt: true,
};

const adminSelect = {
  ...publicSelect,
  status: true,
  published: true,
  finishedAt: true,
  pendingChanges: true,
  version: true,
  createdAt: true,
  updatedAt: true,
};

export const canManageAdmissions = (role) => role === "admissions" || role === "admin";
export const missingCampaign = () =>
  new AppError(404, "CAMPAIGN_NOT_FOUND", "Convocatoria no encontrada.");
const PENDING_FIELDS = [
  "eyebrow",
  "title",
  "examDate",
  "examDateLabel",
  "introduction",
  "description",
  "guidanceTitle",
  "guidance",
  "ctaLabel",
  "bannerUrl",
  "bannerAlt",
];
const clearPending = { pendingChanges: Prisma.DbNull, pendingBannerUrl: null };

const campaignConflict = () =>
  new AppError(
    409,
    "CAMPAIGN_CONFLICT",
    "La convocatoria cambió o su estado impide esta acción. Actualiza la vista.",
  );

export function createAdmissionCampaignRepository(db) {
  const maintenance = createAdmissionCampaignMaintenanceService(db);

  function write(actor, requestId, action, operation) {
    return runAuditedWrite(
      db,
      {
        actor,
        requestId,
        action,
        authorize: canManageAdmissions,
        forbiddenMessage: "No tienes permisos para gestionar convocatorias.",
      },
      async (tx) => {
        const campaign = await operation(tx);
        return { result: campaign, targetId: campaign.id };
      },
    );
  }

  return {
    // Lectura pública sin escrituras: una convocatoria vencida se oculta aquí y
    // la cierra el job horario (o la siguiente operación del panel).
    async getPublished(now = new Date()) {
      const campaign = await db.admissionCampaign.findFirst({
        where: { status: "published" },
        select: { ...publicSelect, status: true },
      });
      const visible = campaign && !isCampaignExpired(campaign, now) ? campaign : null;
      if (visible) delete visible.status;
      return {
        campaign: visible,
        serverTime: now.toISOString(),
      };
    },

    async getCurrent(now = new Date()) {
      await maintenance.closeExpired(now);
      const [campaign, historyCount] = await Promise.all([
        db.admissionCampaign.findFirst({
          where: { status: { in: ["draft", "published"] } },
          select: adminSelect,
        }),
        db.admissionCampaign.count({ where: { status: "finished" } }),
      ]);
      return {
        campaign,
        historyCount,
        serverTime: now.toISOString(),
      };
    },

    async listHistory(page = 1, now = new Date()) {
      await maintenance.closeExpired(now);
      const [rows, total] = await Promise.all([
        db.admissionCampaign.findMany({
          where: { status: "finished" },
          select: adminSelect,
          orderBy: [{ finishedAt: "desc" }, { updatedAt: "desc" }, { id: "desc" }],
          skip: (page - 1) * historyPageSize,
          take: historyPageSize + 1,
        }),
        db.admissionCampaign.count({ where: { status: "finished" } }),
      ]);
      return {
        campaigns: rows.slice(0, historyPageSize),
        hasMore: rows.length > historyPageSize,
        total,
        pageSize: historyPageSize,
        totalPages: Math.max(1, Math.ceil(total / historyPageSize)),
        serverTime: now.toISOString(),
      };
    },

    async create(actor, requestId, data) {
      const now = new Date();
      await maintenance.closeExpired(now);
      assertValidExamDate(data.examDate, now);
      try {
        return await write(actor, requestId, "admission.campaign_created", async (tx) => {
          const existing = await tx.admissionCampaign.findFirst({
            where: { status: { in: ["draft", "published"] } },
            select: { id: true },
          });
          if (existing) throw campaignAlreadyOpen();
          await claimMediaImage(tx, data.bannerUrl);
          return tx.admissionCampaign.create({
            data: {
              ...data,
              examDateLabel: data.examDateLabel || formatExamDateLabel(data.examDate),
              bannerUrl: data.bannerUrl ?? null,
              bannerAlt: data.bannerAlt ?? "",
              status: "draft",
              published: false,
            },
            select: adminSelect,
          });
        });
      } catch (error) {
        if (error?.code === "P2002") throw campaignAlreadyOpen();
        throw error;
      }
    },

    async isPublished(id) {
      const campaign = await db.admissionCampaign.findUnique({
        where: { id },
        select: { status: true },
      });
      if (!campaign) throw missingCampaign();
      return campaign.status === "published";
    },

    // Edición de la convocatoria publicada: los cambios quedan pendientes y la
    // web sigue igual hasta publishChanges.
    saveChanges(actor, requestId, id, version, changes) {
      if (changes.examDate) assertValidExamDate(changes.examDate, new Date());
      return write(actor, requestId, "admission.campaign_changes_saved", async (tx) => {
        await tx.$queryRaw`SELECT id FROM admission_campaigns WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.admissionCampaign.findUnique({ where: { id } });
        if (!current) throw missingCampaign();
        if (current.status !== "published" || current.version !== version) throw campaignConflict();
        const next = { ...changes };
        if (next.examDate && next.examDateLabel === undefined)
          next.examDateLabel = formatExamDateLabel(next.examDate);
        const pending = pickPending(current, next, PENDING_FIELDS);
        if (pending.bannerUrl) await claimMediaImage(tx, pending.bannerUrl);
        const hasPending = Object.keys(pending).length > 0;
        return tx.admissionCampaign.update({
          where: { id },
          data: {
            ...(hasPending
              ? { pendingChanges: pending, pendingBannerUrl: pending.bannerUrl ?? null }
              : clearPending),
            version: { increment: 1 },
          },
          select: adminSelect,
        });
      });
    },

    publishChanges(actor, requestId, id, version) {
      const now = new Date();
      return write(actor, requestId, "admission.campaign_changes_published", async (tx) => {
        await tx.$queryRaw`SELECT id FROM admission_campaigns WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.admissionCampaign.findUnique({ where: { id } });
        if (!current) throw missingCampaign();
        if (
          current.status !== "published" ||
          !current.pendingChanges ||
          current.version !== version
        )
          throw campaignConflict();
        const changes = revivePending(current.pendingChanges, ["examDate"]);
        if (changes.examDate) assertValidExamDate(changes.examDate, now);
        return tx.admissionCampaign.update({
          where: { id },
          data: { ...changes, ...clearPending, version: { increment: 1 } },
          select: adminSelect,
        });
      });
    },

    discardChanges(actor, requestId, id, version) {
      return write(actor, requestId, "admission.campaign_changes_discarded", async (tx) => {
        await tx.$queryRaw`SELECT id FROM admission_campaigns WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.admissionCampaign.findUnique({ where: { id } });
        if (!current) throw missingCampaign();
        if (!current.pendingChanges || current.version !== version) throw campaignConflict();
        return tx.admissionCampaign.update({
          where: { id },
          data: { ...clearPending, version: { increment: 1 } },
          select: adminSelect,
        });
      });
    },

    update(actor, requestId, id, version, changes) {
      const now = new Date();
      if (changes.examDate) assertValidExamDate(changes.examDate, now);
      return write(actor, requestId, "admission.campaign_edited", async (tx) => {
        await tx.$queryRaw`SELECT id FROM admission_campaigns WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.admissionCampaign.findUnique({ where: { id } });
        if (!current) throw missingCampaign();
        if (current.status === "finished") throw campaignFinishedError();
        if (current.status !== "draft" || current.version !== version) throw campaignConflict();
        if (changes.bannerUrl !== undefined) {
          await claimMediaImage(tx, changes.bannerUrl);
        }
        const nextLabel =
          changes.examDateLabel ??
          (changes.examDate ? formatExamDateLabel(changes.examDate) : undefined);
        return tx.admissionCampaign.update({
          where: { id },
          data: {
            ...changes,
            ...(nextLabel !== undefined ? { examDateLabel: nextLabel } : {}),
            version: { increment: 1 },
          },
          select: adminSelect,
        });
      });
    },

    publish(actor, requestId, id, version) {
      const now = new Date();
      return write(actor, requestId, "admission.campaign_published", async (tx) => {
        await tx.$queryRaw`SELECT id FROM admission_campaigns WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.admissionCampaign.findUnique({ where: { id } });
        if (!current) throw missingCampaign();
        if (current.status === "finished") throw campaignFinishedError();
        if (current.status !== "draft" || current.version !== version) throw campaignConflict();
        assertValidExamDate(current.examDate, now);
        if (current.bannerUrl) {
          await claimMediaImage(tx, current.bannerUrl);
        }
        return tx.admissionCampaign.update({
          where: { id },
          data: {
            status: "published",
            published: true,
            publishedAt: now,
            version: { increment: 1 },
          },
          select: adminSelect,
        });
      });
    },

    unpublish(actor, requestId, id, version) {
      return write(actor, requestId, "admission.campaign_withdrawn", async (tx) => {
        await tx.$queryRaw`SELECT id FROM admission_campaigns WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.admissionCampaign.findUnique({ where: { id } });
        if (!current) throw missingCampaign();
        if (current.status === "finished") throw campaignFinishedError();
        if (current.status !== "published" || current.version !== version) throw campaignConflict();
        // Al retirarla, los cambios pendientes pasan al borrador.
        const pending = current.pendingChanges
          ? revivePending(current.pendingChanges, ["examDate"])
          : {};
        return tx.admissionCampaign.update({
          where: { id },
          data: {
            ...pending,
            ...clearPending,
            status: "draft",
            published: false,
            version: { increment: 1 },
          },
          select: adminSelect,
        });
      });
    },

    finish(actor, requestId, id, version) {
      const now = new Date();
      return write(actor, requestId, "admission.campaign_finished", async (tx) => {
        await tx.$queryRaw`SELECT id FROM admission_campaigns WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.admissionCampaign.findUnique({ where: { id } });
        if (!current) throw missingCampaign();
        if (current.status === "finished") throw campaignFinishedError();
        if (current.version !== version) throw campaignConflict();
        return tx.admissionCampaign.update({
          where: { id },
          data: {
            ...clearPending,
            status: "finished",
            published: false,
            finishedAt: now,
            version: { increment: 1 },
          },
          select: adminSelect,
        });
      });
    },

    remove(actor, requestId, id, version) {
      return write(actor, requestId, "admission.campaign_deleted", async (tx) => {
        await tx.$queryRaw`SELECT id FROM admission_campaigns WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.admissionCampaign.findUnique({ where: { id } });
        if (!current) throw missingCampaign();
        if (current.status !== "draft" || current.version !== version) throw campaignConflict();
        await tx.admissionCampaign.delete({ where: { id } });
        return current;
      });
    },
  };
}
