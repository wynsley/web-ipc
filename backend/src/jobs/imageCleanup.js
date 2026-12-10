import { scheduleJob } from "./scheduleJob.js";

export function startImageCleanup(maintenance) {
  return scheduleJob({
    event: "image.cleanup",
    task: () => maintenance.cleanup(),
    firstDelayMs: 1000,
    intervalMs: 3_600_000,
    shouldLog: (result) => Boolean(result.removed || result.failures),
  });
}
