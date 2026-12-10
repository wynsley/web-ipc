import { SESSION_IDLE_MS } from "./authSettings.js";

// Margen antes de borrar: deja un día de rastro para diagnosticar incidencias recientes.
export const AUTH_PURGE_GRACE_MS = 24 * 60 * 60_000;

// Borra filas de autenticación que ya no sirven. Las activaciones sin usar se conservan
// aunque venzan porque marcan la cuenta como «pendiente» en el panel.
export function createAuthMaintenanceService(db) {
  return {
    async purgeExpired(now = new Date()) {
      const cutoff = new Date(now.getTime() - AUTH_PURGE_GRACE_MS);
      const idleCutoff = new Date(cutoff.getTime() - SESSION_IDLE_MS);
      const [rateLimits, sessions, challenges, activations] = await db.$transaction([
        db.authRateLimit.deleteMany({ where: { expiresAt: { lt: now } } }),
        // Los refresh tokens se borran en cascada con su sesión.
        db.session.deleteMany({
          where: {
            OR: [
              { expiresAt: { lt: cutoff } },
              { revokedAt: { lt: cutoff } },
              { lastSeenAt: { lt: idleCutoff } },
            ],
          },
        }),
        db.mfaChallenge.deleteMany({ where: { expiresAt: { lt: cutoff } } }),
        db.activation.deleteMany({ where: { usedAt: { lt: cutoff } } }),
      ]);
      return {
        rateLimits: rateLimits.count,
        sessions: sessions.count,
        mfaChallenges: challenges.count,
        activations: activations.count,
      };
    },
  };
}
