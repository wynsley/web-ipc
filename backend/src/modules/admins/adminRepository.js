import { AppError } from "../../middleware/errors.js";
import { recordAudit } from "../audit/auditRepository.js";
import { consumeAdminProof, revokeAccess } from "../auth/reauthProof.js";

export const publicAdmin = { id: true, name: true, email: true, role: true, isActive: true };

async function lockTarget(tx, targetId) {
  const rows = await tx.$queryRaw`SELECT id FROM admins WHERE id = ${targetId}::uuid FOR UPDATE`;
  if (!rows.length) throw new AppError(404, "ACCOUNT_NOT_FOUND", "Cuenta no encontrada.");
  return tx.admin.findUnique({ where: { id: targetId } });
}

const hasPendingActivation = async (tx, adminId) =>
  Boolean(
    await tx.activation.findFirst({ where: { adminId, usedAt: null }, select: { id: true } }),
  );

export function createAdminRepository(db) {
  return {
    async listAccounts() {
      const rows = await db.admin.findMany({
        select: { ...publicAdmin, activations: { where: { usedAt: null }, select: { id: true } } },
        orderBy: [{ name: "asc" }, { id: "asc" }],
      });
      // status distingue invitación pendiente de cuenta desactivada (reactivable).
      return rows.map(({ activations, ...admin }) => ({
        ...admin,
        status: admin.isActive ? "active" : activations.length ? "pending" : "deactivated",
      }));
    },
    findByEmail: (email) => db.admin.findUnique({ where: { email } }),
    async deactivateAccount(actor, proof, targetId, requestId) {
      return db.$transaction(async (tx) => {
        // Bloquea primero a los administradores activos (orden fijo) para evitar
        // interbloqueos entre dos administradores que actúan a la vez.
        await tx.$queryRaw`SELECT id FROM admins WHERE role = 'admin' AND "isActive" = true ORDER BY id FOR UPDATE`;
        await consumeAdminProof(tx, actor, proof);

        const rows =
          await tx.$queryRaw`SELECT id FROM admins WHERE id = ${targetId}::uuid FOR UPDATE`;
        if (!rows.length) {
          throw new AppError(404, "ACCOUNT_NOT_FOUND", "Cuenta no encontrada.");
        }
        const target = await tx.admin.findUnique({ where: { id: targetId } });
        if (!target.isActive) {
          throw new AppError(409, "ACCOUNT_INACTIVE", "Esta cuenta ya está inactiva.");
        }
        if (target.role === "admin") {
          const activeAdmins = await tx.admin.count({
            where: { role: "admin", isActive: true },
          });
          if (activeAdmins <= 1) {
            throw new AppError(
              409,
              "LAST_ADMIN_PROTECTED",
              "No se puede desactivar al último administrador activo.",
            );
          }
        }
        const now = new Date();
        const admin = await tx.admin.update({
          where: { id: target.id },
          data: { isActive: false, resetHash: null, resetExpiresAt: null, resetMfa: false },
          select: publicAdmin,
        });
        await revokeAccess(tx, target.id, now);
        await tx.activation.deleteMany({
          where: { adminId: target.id, usedAt: null },
        });
        await recordAudit(tx, "admin.deactivate", actor.admin.id, target.id, requestId);
        return admin;
      });
    },

    async changeRole(actor, proof, targetId, role, requestId) {
      return db.$transaction(async (tx) => {
        // Bloquea primero a los administradores activos (orden fijo) para evitar
        // interbloqueos entre dos administradores que actúan a la vez.
        await tx.$queryRaw`SELECT id FROM admins WHERE role = 'admin' AND "isActive" = true ORDER BY id FOR UPDATE`;
        await consumeAdminProof(tx, actor, proof);

        const target = await lockTarget(tx, targetId);
        if (target.id === actor.admin.id) {
          throw new AppError(
            409,
            "INVALID_TARGET",
            "No puedes cambiar el rol de tu propia cuenta.",
          );
        }
        if (!target.isActive && !(await hasPendingActivation(tx, target.id))) {
          throw new AppError(
            409,
            "ACCOUNT_INACTIVE",
            "Reactiva la cuenta antes de cambiar su rol.",
          );
        }
        if (target.role === role) {
          throw new AppError(409, "ROLE_UNCHANGED", "La cuenta ya tiene ese rol.");
        }
        if (target.role === "admin" && target.isActive) {
          const activeAdmins = await tx.admin.count({ where: { role: "admin", isActive: true } });
          if (activeAdmins <= 1) {
            throw new AppError(
              409,
              "LAST_ADMIN_PROTECTED",
              "No se puede quitar el rol al último administrador activo.",
            );
          }
        }
        const admin = await tx.admin.update({
          where: { id: target.id },
          data: { role },
          select: publicAdmin,
        });
        // Las sesiones abiertas se cierran para que el nuevo rol aplique desde el próximo acceso.
        await revokeAccess(tx, target.id);
        await recordAudit(tx, "admin.role_changed", actor.admin.id, target.id, requestId);
        return admin;
      });
    },

    async reactivateAccount(actor, proof, targetId, tokenHash, expiresAt, requestId) {
      return db.$transaction(async (tx) => {
        await consumeAdminProof(tx, actor, proof);
        const target = await lockTarget(tx, targetId);
        if (target.isActive || (await hasPendingActivation(tx, target.id))) {
          throw new AppError(
            409,
            "ACCOUNT_NOT_DEACTIVATED",
            "Solo se pueden reactivar cuentas desactivadas.",
          );
        }
        // La persona vuelve a activar su cuenta con contraseña y autenticador nuevos.
        await tx.admin.update({
          where: { id: target.id },
          data: {
            mfaSecret: null,
            mfaLastStep: null,
            resetHash: null,
            resetExpiresAt: null,
            resetMfa: false,
          },
        });
        await tx.recoveryCode.deleteMany({ where: { adminId: target.id } });
        await revokeAccess(tx, target.id);
        await tx.activation.deleteMany({ where: { adminId: target.id } });
        await tx.activation.create({ data: { adminId: target.id, tokenHash, expiresAt } });
        await recordAudit(tx, "admin.reactivation_issued", actor.admin.id, target.id, requestId);
        return tx.admin.findUnique({ where: { id: target.id }, select: publicAdmin });
      });
    },
  };
}
