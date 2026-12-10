import { AppError } from "../../middleware/errors.js";
import { recordAudit } from "../audit/auditRepository.js";
import { isSessionActive, unauthorized } from "./sessionPolicy.js";

export function runAuditedWrite(
  db,
  { actor, requestId, action, authorize, forbiddenMessage },
  operation,
) {
  return db.$transaction(async (tx) => {
    const session = await tx.session.findUnique({
      where: { id: actor.sessionId },
      include: { admin: true },
    });
    if (!isSessionActive(session)) throw unauthorized();
    if (!authorize(session.admin.role)) {
      throw new AppError(403, "FORBIDDEN", forbiddenMessage);
    }
    const { result, targetId } = await operation(tx, session.admin);
    await recordAudit(tx, action, session.admin.id, targetId, requestId);
    return result;
  });
}
