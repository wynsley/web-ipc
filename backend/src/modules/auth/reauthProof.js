import { AppError } from "../../middleware/errors.js";
import { isSessionActive, unauthorized } from "./sessionPolicy.js";

// Consume la prueba de reautenticación (contraseña + TOTP nuevo) dentro de la transacción:
// el paso TOTP no puede reutilizarse y la sesión debe seguir activa.
export async function consumeProof(tx, actor, { admin, step }) {
  await tx.$queryRaw`SELECT id FROM sessions WHERE id = ${actor.sessionId}::uuid FOR UPDATE`;
  const session = await tx.session.findUnique({
    where: { id: actor.sessionId },
    include: { admin: true },
  });
  if (!isSessionActive(session) || session.adminId !== admin.id) throw unauthorized();
  const result = await tx.admin.updateMany({
    where: {
      id: admin.id,
      isActive: true,
      passwordHash: admin.passwordHash,
      mfaSecret: admin.mfaSecret,
      OR: [{ mfaLastStep: null }, { mfaLastStep: { lt: step } }],
    },
    data: { mfaLastStep: step },
  });
  if (!result.count)
    throw new AppError(403, "REAUTH_REQUIRED", "Usa un código nuevo del autenticador.");
  return session.admin.role;
}

export async function consumeAdminProof(tx, actor, proof) {
  const role = await consumeProof(tx, actor, proof);
  if (role !== "admin") throw new AppError(403, "FORBIDDEN", "Se requiere un administrador.");
}

// Cierra todas las sesiones y desafíos MFA pendientes de una cuenta.
export async function revokeAccess(tx, adminId, now = new Date()) {
  await tx.session.updateMany({
    where: { adminId, revokedAt: null },
    data: { revokedAt: now },
  });
  await tx.mfaChallenge.updateMany({
    where: { adminId, usedAt: null },
    data: { usedAt: now },
  });
}
