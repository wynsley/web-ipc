import { scheduleJob } from "./scheduleJob.js";

export function startInquiryAutoArchive(maintenance) {
  return scheduleJob({
    event: "inquiry.auto_archive",
    task: () => maintenance.archiveResolved(),
    firstDelayMs: 2000,
    intervalMs: 3_600_000,
    shouldLog: (result) => result.archived > 0,
  });
}
