import { AppError } from "../../middleware/errors.js";
import { digest, hashPassword, newToken, verifyPassword } from "./authCrypto.js";

const WINDOW_MS = 15 * 60_000;
// Límite estricto por correo + IP: frena la fuerza bruta sin que alguien desde otras IP
// pueda bloquear al titular. El límite por correo es holgado y solo protege Argon2id.
export const LOGIN_ACCOUNT_IP_MAX = 5;
export const LOGIN_ACCOUNT_MAX = 50;

export async function createLoginService(repository, mfa) {
  const dummyHash = await hashPassword(newToken());
  return {
    async login(data, previousToken, requestId, ip) {
      const accountIpKey = digest("account-ip:" + data.email + ":" + ip);
      await repository.limit(accountIpKey, LOGIN_ACCOUNT_IP_MAX, WINDOW_MS);
      await repository.limit(digest("account:" + data.email), LOGIN_ACCOUNT_MAX, WINDOW_MS);
      const admin = await repository.findByEmail(data.email);
      const matches = await verifyPassword(admin?.passwordHash ?? dummyHash, data.password);
      if (!matches || !admin?.isActive) {
        // Solo se audita si la cuenta existe; el mensaje es el mismo en ambos casos.
        if (admin) await repository.recordAuthFailure("auth.login_failed", admin.id, requestId);
        throw new AppError(401, "INVALID_CREDENTIALS", "Correo o contraseña incorrectos.");
      }
      await repository.resetLimit(accountIpKey);
      return mfa.beginMfa(admin, previousToken);
    },
  };
}
