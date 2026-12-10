import { scheduleJob } from "./scheduleJob.js";

export function startAuthCleanup(maintenance) {
  return scheduleJob({
    event: "auth.cleanup",
    task: () => maintenance.purgeExpired(),
    firstDelayMs: 5000,
    intervalMs: 24 * 3_600_000,
    shouldLog: (result) => Object.values(result).some((count) => count > 0),
  });
}
