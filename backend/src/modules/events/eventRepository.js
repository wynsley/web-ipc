import { assertEventDates, eventConflict, scheduleChanges } from "./eventSchedulePolicy.js";
import { recordScheduleChange } from "./eventChangeRepository.js";
import { adminEventScope, defaultEventOrder } from "./eventFilters.js";
import { Prisma } from "@prisma/client";
import { AppError } from "../../middleware/errors.js";
import { runAuditedWrite } from "../auth/auditedWrite.js";
import { claimMediaImage } from "../media/imageReference.js";
import { pickPending } from "../drafts/pendingChanges.js";

const visible = {
  status: true,
  scheduleNotice: true,
  previousStartsAt: true,
  previousEndsAt: true,
  id: true,
  title: true,
  description: true,
  location: true,
  startsAt: true,
  endsAt: true,
  imageUrl: true,
  imageCrop: true,
  highlights: true,
  featured: true,
};
const pageSize = 20;

// Campos que un evento publicado puede cambiar en borrador. Las fechas no:
// en un evento publicado se cambian con «Reprogramar» (aviso público).
const PENDING_FIELDS = [
  "title",
  "description",
  "location",
  "imageUrl",
  "imageCrop",
  "highlights",
  "featured",
];

const clearPending = { pendingChanges: Prisma.DbNull, pendingImageUrl: null };

const sameTime = (a, b) => (a ? +new Date(a) : null) === (b ? +new Date(b) : null);
export const canManageEvents = (role) => role === "events" || role === "admin";
export const missingEvent = () => new AppError(404, "EVENT_NOT_FOUND", "Evento no encontrado.");

export function createEventRepository(db) {
  function write(actor, requestId, action, operation) {
    return runAuditedWrite(
      db,
      {
        actor,
        requestId,
        action,
        authorize: canManageEvents,
        forbiddenMessage: "No tienes permisos para gestionar eventos.",
      },
      async (tx) => {
        const event = await operation(tx);
        return { result: event, targetId: event.id };
      },
    );
  }
  return {
    async list(page, publicOnly, scope = "all") {
      const now = new Date();
      if (publicOnly) {
        const rows = await db.event.findMany({
          where: { published: true },
          select: visible,
          orderBy: defaultEventOrder,
          skip: (page - 1) * pageSize,
          take: pageSize + 1,
        });
        return {
          events: rows.slice(0, pageSize),
          hasMore: rows.length > pageSize,
          serverTime: now.toISOString(),
        };
      }
      const { where, orderBy, active, drafts, past } = adminEventScope(scope, now);
      const [rows, publishedCount, draftsCount, pastCount] = await Promise.all([
        db.event.findMany({
          where,
          select: { ...visible, published: true, version: true, pendingChanges: true },
          orderBy,
          skip: (page - 1) * pageSize,
          take: pageSize + 1,
        }),
        db.event.count({ where: active }),
        db.event.count({ where: drafts }),
        db.event.count({ where: past }),
      ]);
      const counts = {
        published: publishedCount,
        drafts: draftsCount,
        past: pastCount,
        all: publishedCount + draftsCount + pastCount,
      };
      const total = counts[scope] ?? counts.all;
      return {
        events: rows.slice(0, pageSize),
        hasMore: rows.length > pageSize,
        total,
        pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
        serverTime: now.toISOString(),
        counts,
      };
    },
    async history(id, page) {
      if (!(await db.event.findUnique({ where: { id }, select: { id: true } })))
        throw missingEvent();
      const changes = await db.eventChange.findMany({
        where: { eventId: id },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize + 1,
      });
      return { changes: changes.slice(0, pageSize), hasMore: changes.length > pageSize };
    },
    transition(actor, requestId, id, action, input) {
      return write(actor, requestId, "event." + action, async (tx) => {
        await tx.$queryRaw`SELECT id FROM events WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.event.findUnique({ where: { id } });
        if (!current) throw missingEvent();
        if (current.version !== input.version) throw eventConflict();
        const changes = scheduleChanges(current, action, input);
        const event = await tx.event.update({
          where: { id },
          data: { ...changes, version: { increment: 1 } },
        });
        await recordScheduleChange(tx, current, event, action, input.reason, actor);
        return event;
      });
    },
    async get(id) {
      const event = await db.event.findUnique({ where: { id } });
      if (!event) throw missingEvent();
      return event;
    },
    create(actor, requestId, data) {
      return write(actor, requestId, "event.created", async (tx) => {
        assertEventDates(data);
        await claimMediaImage(tx, data.imageUrl);
        return tx.event.create({ data });
      });
    },
    // Edición de un evento publicado: los cambios quedan pendientes y la web
    // sigue igual hasta publishChanges.
    saveChanges(actor, requestId, id, version, changes) {
      return write(actor, requestId, "event.changes_saved", async (tx) => {
        await tx.$queryRaw`SELECT id FROM events WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.event.findUnique({ where: { id } });
        if (!current) throw missingEvent();
        if (!current.published || current.version !== version) throw eventConflict();
        if (
          ("startsAt" in changes && !sameTime(changes.startsAt, current.startsAt)) ||
          ("endsAt" in changes && !sameTime(changes.endsAt, current.endsAt))
        ) {
          throw new AppError(
            422,
            "EVENT_DATES_LOCKED",
            "Para cambiar la fecha de un evento publicado usa «Reprogramar» o «Posponer».",
          );
        }
        const pending = pickPending(current, changes, PENDING_FIELDS);
        if ("imageUrl" in pending) await claimMediaImage(tx, pending.imageUrl);
        const hasPending = Object.keys(pending).length > 0;
        return tx.event.update({
          where: { id },
          data: {
            ...(hasPending
              ? { pendingChanges: pending, pendingImageUrl: pending.imageUrl ?? null }
              : clearPending),
            version: { increment: 1 },
          },
        });
      });
    },
    publishChanges(actor, requestId, id, version) {
      return write(actor, requestId, "event.changes_published", async (tx) => {
        await tx.$queryRaw`SELECT id FROM events WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.event.findUnique({ where: { id } });
        if (!current) throw missingEvent();
        if (!current.published || !current.pendingChanges || current.version !== version)
          throw eventConflict();
        return tx.event.update({
          where: { id },
          data: { ...current.pendingChanges, ...clearPending, version: { increment: 1 } },
        });
      });
    },
    discardChanges(actor, requestId, id, version) {
      return write(actor, requestId, "event.changes_discarded", async (tx) => {
        await tx.$queryRaw`SELECT id FROM events WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.event.findUnique({ where: { id } });
        if (!current) throw missingEvent();
        if (!current.pendingChanges || current.version !== version) throw eventConflict();
        return tx.event.update({
          where: { id },
          data: { ...clearPending, version: { increment: 1 } },
        });
      });
    },
    update(actor, requestId, id, version, changes, action) {
      return write(actor, requestId, action, async (tx) => {
        const current = await tx.event.findUnique({ where: { id } });
        if (!current) throw missingEvent();
        // Al retirar un evento, sus cambios pendientes pasan al borrador.
        if (changes.published === false && current.pendingChanges) {
          changes = { ...current.pendingChanges, ...changes, ...clearPending };
        }
        assertEventDates({ ...current, ...changes });
        await claimMediaImage(tx, changes.imageUrl);
        const [event] = await tx.event.updateManyAndReturn({
          where: { id, version, published: changes.published === false },
          data: { ...changes, version: { increment: 1 } },
        });
        if (event) {
          if (+current.startsAt !== +event.startsAt || +current.endsAt !== +event.endsAt)
            await recordScheduleChange(
              tx,
              current,
              event,
              "draft_dates",
              "Corrección de fechas del borrador",
              actor,
            );
          return event;
        }
        if (!(await tx.event.findUnique({ where: { id }, select: { id: true } })))
          throw missingEvent();
        throw new AppError(
          409,
          "EVENT_CONFLICT",
          "El evento cambió o su estado impide esta acción. Actualiza la lista.",
        );
      });
    },
    remove(actor, requestId, id, version) {
      return write(actor, requestId, "event.deleted", async (tx) => {
        await tx.$queryRaw`SELECT id FROM events WHERE id = ${id}::uuid FOR UPDATE`;
        const current = await tx.event.findUnique({ where: { id } });
        if (!current) throw missingEvent();
        if (current.published || current.version !== version) throw eventConflict();
        await tx.event.delete({ where: { id } });
        return current;
      });
    },
  };
}
