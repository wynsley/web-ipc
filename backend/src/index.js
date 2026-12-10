import { serve } from "@hono/node-server";
import { getConnInfo } from "@hono/node-server/conninfo";
import { loadConfig } from "./config/env.js";
import { createClientIpResolver } from "./infrastructure/http/clientIp.js";
import { createDatabase } from "./infrastructure/database/prisma.js";
import { createApp } from "./app.js";

import { createLocalImageStorage } from "./infrastructure/storage/localImageStorage.js";
import { createImageMaintenanceRepository } from "./modules/media/imageMaintenanceRepository.js";
import { createImageMaintenanceService } from "./modules/media/imageMaintenanceService.js";
import { startImageCleanup } from "./jobs/imageCleanup.js";
import { createInquiryMaintenanceService } from "./modules/inquiries/inquiryMaintenanceService.js";
import { startInquiryAutoArchive } from "./jobs/inquiryAutoArchive.js";
import { createAdmissionCampaignMaintenanceService } from "./modules/admissions/admissionCampaignMaintenanceService.js";
import { startAdmissionCampaignAutoFinish } from "./jobs/admissionCampaignAutoFinish.js";
import { createAuthMaintenanceService } from "./modules/auth/authMaintenanceService.js";
import { startAuthCleanup } from "./jobs/authCleanup.js";

const config = loadConfig();
const resolveClientIp = createClientIpResolver(config.trustedProxies);
const db = createDatabase(config.databaseUrl, { poolMax: config.dbPoolMax });
await db.$connect();
const app = await createApp({
  db,
  config,
  // X-Forwarded-For / X-Real-IP solo se aceptan si la conexión viene de TRUST_PROXY.
  clientIp: (c) => resolveClientIp(getConnInfo(c).remote.address, (name) => c.req.header(name)),
});
const stopCleanup = startImageCleanup(
  createImageMaintenanceService(
    createImageMaintenanceRepository(db),
    createLocalImageStorage(config.mediaDirectory),
    config.mediaRetentionDays,
  ),
);
const stopInquiryArchive = startInquiryAutoArchive(
  createInquiryMaintenanceService(db, config.inquiryArchiveDays),
);
const stopCampaignAutoFinish = startAdmissionCampaignAutoFinish(
  createAdmissionCampaignMaintenanceService(db),
);
const stopAuthCleanup = startAuthCleanup(createAuthMaintenanceService(db));
const server = serve(
  {
    fetch: app.fetch,
    hostname: config.host,
    port: config.port,
  },
  (info) => console.log(`Backend disponible en ${info.address}:${info.port}`),
);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    server.close(async () => {
      await Promise.all([
        stopCleanup(),
        stopInquiryArchive(),
        stopCampaignAutoFinish(),
        stopAuthCleanup(),
      ]);
      await db.$disconnect();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 5000).unref();
  });
}
