import { scheduleJob } from "./scheduleJob.js";

export function startAdmissionCampaignAutoFinish(maintenance) {
  return scheduleJob({
    event: "admission.campaign_auto_finished",
    failedEvent: "admission.campaign_auto_finish_failed",
    task: () => maintenance.closeExpired(),
    firstDelayMs: 3000,
    intervalMs: 3_600_000,
    shouldLog: (result) => result.finished > 0,
  });
}
