import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import sharp from "sharp";
import { createAdmissionCampaignMaintenanceService } from "../src/modules/admissions/admissionCampaignMaintenanceService.js";
import { createImageMaintenanceRepository } from "../src/modules/media/imageMaintenanceRepository.js";
import { createImageMaintenanceService } from "../src/modules/media/imageMaintenanceService.js";
import { createJwtContext } from "./helpers/jwtContext.js";
import { finishTestLogin } from "./helpers/mfaLogin.js";

const sampleCampaign = {
  eyebrow: "Admisión 2030-I",
  title: "Examen de admisión ordinario",
  examDate: "2030-04-05T09:00:00-05:00",
  examDateLabel: "5 de abril de 2030 · 9:00 a. m.",
  introduction: "Empieza a construir tu futuro profesional en el Instituto Privado Celendín.",
  description:
    "Conoce nuestras carreras técnicas y consulta cómo participar en el examen de admisión.",
  guidanceTitle: "Prepárate para postular",
  guidance: "Consulta los requisitos, fechas y orientación personalizada con un asesor.",
  ctaLabel: "Quiero orientación",
  bannerAlt: "Afiche oficial de Admisión 2030-I del IPC",
};

test("Convocatoria única de admisión: bloqueo de duplicados, cambios pendientes, historial y cierre automático", async () => {
  const ctx = await createJwtContext();
  const campaignIds = [];
  const imageIds = [];
  const adminIds = [];
  try {
    const adminSession = await ctx.login();

    async function createActiveStaff(name, email, role) {
      const regRes = await ctx.request(
        "/register",
        { name, email, role, ...(await ctx.proof(adminSession)) },
        adminSession,
      );
      assert.equal(regRes.status, 201);
      const invited = (await regRes.json()).data;
      adminIds.push(invited.admin.id);
      const password = randomBytes(24).toString("hex");
      const actRes = await ctx.request("/activate", { token: invited.activationToken, password });
      assert.equal(actRes.status, 200);
      const begin = await ctx.request("/login", { email, password });
      return ctx.read(await finishTestLogin(begin, ctx.request, ctx.db, ctx.config, email));
    }

    const admissionsSession = await createActiveStaff(
      "Responsable Admisión",
      "camp-admision@example.test",
      "admissions",
    );
    const eventsSession = await createActiveStaff(
      "Operador Eventos",
      "camp-eventos@example.test",
      "events",
    );

    const api = (session, path, method = "GET", input) =>
      ctx.app.request("/api/v1/admin/admissions/campaigns" + path, {
        method,
        headers: {
          Authorization: "Bearer " + session.accessToken,
          "Content-Type": "application/json",
          "X-IPC-Client": "admin",
          "X-CSRF-Token": session.csrf,
        },
        ...(input && { body: JSON.stringify(input) }),
      });

    // Sin sesión -> 401; rol events -> 403
    assert.equal((await ctx.app.request("/api/v1/admin/admissions/campaigns/current")).status, 401);
    assert.equal((await api(eventsSession, "/current")).status, 403);
    assert.equal((await api(eventsSession, "/history")).status, 403);
    assert.equal((await api(eventsSession, "", "POST", sampleCampaign)).status, 403);

    // Lectura pública y vigente vacías al inicio
    assert.equal(
      (await (await ctx.app.request("/api/v1/admissions/campaign")).json()).data.campaign,
      null,
    );
    const emptyCurrent = (await (await api(admissionsSession, "/current")).json()).data;
    assert.equal(emptyCurrent.campaign, null);
    assert.equal(emptyCurrent.historyCount, 0);

    // Rechaza fecha de examen ya vencida en Lima (422)
    assert.equal(
      (
        await api(admissionsSession, "", "POST", {
          ...sampleCampaign,
          examDate: "2020-01-10T09:00:00-05:00",
        })
      ).status,
      422,
    );

    // Rol admissions sube afiche WebP
    const pngBytes = await sharp({
      create: { width: 48, height: 64, channels: 3, background: "#0E3C66" },
    })
      .png()
      .toBuffer();
    const form = new FormData();
    form.append("image", new File([pngBytes], "afiche.png", { type: "image/png" }));
    const uploadRes = await ctx.app.request("/api/v1/admin/images", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + admissionsSession.accessToken,
        "X-IPC-Client": "admin",
        "X-CSRF-Token": admissionsSession.csrf,
      },
      body: form,
    });
    assert.equal(uploadRes.status, 201);
    const { imageUrl } = (await uploadRes.json()).data;
    imageIds.push(imageUrl.split("/").pop());

    // Dos creaciones simultáneas: PostgreSQL garantiza solo UNA abierta ([201, 409])
    const raced = await Promise.all([
      api(admissionsSession, "", "POST", { ...sampleCampaign, bannerUrl: imageUrl }),
      api(adminSession, "", "POST", { ...sampleCampaign, bannerUrl: imageUrl }),
    ]);
    assert.deepEqual(raced.map((r) => r.status).sort(), [201, 409]);
    const winnerRes = raced.find((r) => r.status === 201);
    const camp1 = (await winnerRes.json()).data;
    campaignIds.push(camp1.id);
    assert.equal(camp1.status, "draft");
    assert.equal(camp1.published, false);

    // Mientras es borrador, el afiche es privado y está protegido contra limpieza de medios
    assert.equal((await ctx.app.request(imageUrl)).status, 404);
    let removedKeys = 0;
    const mediaMaintenance = createImageMaintenanceService(
      createImageMaintenanceRepository(ctx.db),
      {
        remove: async () => {
          removedKeys++;
        },
        oldKeys: async () => [],
      },
      1,
    );
    await mediaMaintenance.cleanup(new Date(Date.now() + 10 * 86_400_000));
    assert.equal(removedKeys, 0);

    // Publicar convocatoria y editar directamente estando publicada
    const pub1 = await api(admissionsSession, "/" + camp1.id + "/publish", "POST", { version: 1 });
    assert.equal(pub1.status, 200);
    assert.equal((await pub1.json()).data.status, "published");
    assert.equal((await ctx.app.request(imageUrl)).status, 200);

    // Editar la convocatoria publicada deja los cambios pendientes: la web no cambia.
    const publicTitle = async () =>
      (await (await ctx.app.request("/api/v1/admissions/campaign")).json()).data.campaign.title;
    const pendingRes = await api(admissionsSession, "/" + camp1.id, "PATCH", {
      version: 2,
      title: "Nuevo título",
      examDate: "2030-04-12T09:00:00-05:00",
    });
    assert.equal(pendingRes.status, 200);
    const pendingData = (await pendingRes.json()).data;
    assert.equal(pendingData.version, 3);
    assert.equal(pendingData.pendingChanges.title, "Nuevo título");
    assert.ok(pendingData.pendingChanges.examDateLabel);
    assert.equal(await publicTitle(), sampleCampaign.title);
    assert.equal(
      (await api(admissionsSession, "/" + camp1.id + "/pending", "DELETE", { version: 3 })).status,
      200,
    );
    assert.equal(
      (
        await api(admissionsSession, "/" + camp1.id, "PATCH", {
          version: 4,
          title: "Nuevo título",
        })
      ).status,
      200,
    );
    const published = await api(admissionsSession, "/" + camp1.id + "/publish-changes", "POST", {
      version: 5,
    });
    assert.equal(published.status, 200);
    assert.equal((await published.json()).data.pendingChanges, null);
    assert.equal(await publicTitle(), "Nuevo título");

    // No se puede crear otra ni eliminar mientras está publicada (409)
    assert.equal((await api(adminSession, "", "POST", sampleCampaign)).status, 409);
    assert.equal(
      (await api(admissionsSession, "/" + camp1.id, "DELETE", { version: 6 })).status,
      409,
    );

    // Finalizar manualmente la convocatoria -> pasa a Historial (solo lectura) y libera el espacio
    const finished1 = await api(admissionsSession, "/" + camp1.id + "/finish", "POST", {
      version: 6,
    });
    assert.equal(finished1.status, 200);
    const finData = (await finished1.json()).data;
    assert.equal(finData.status, "finished");
    assert.equal(finData.published, false);
    assert.ok(finData.finishedAt);
    assert.equal((await ctx.app.request(imageUrl)).status, 404);

    // Una convocatoria finalizada no se puede editar ni volver a publicar (409)
    assert.equal(
      (await api(admissionsSession, "/" + camp1.id, "PATCH", { version: 7, title: "Otro" })).status,
      409,
    );
    assert.equal(
      (await api(admissionsSession, "/" + camp1.id + "/publish", "POST", { version: 7 })).status,
      409,
    );

    // Historial devuelve la convocatoria finalizada y /current queda libre
    const historyRes = await api(admissionsSession, "/history?page=1");
    assert.equal(historyRes.status, 200);
    const historyData = (await historyRes.json()).data;
    assert.equal(historyData.total, 1);
    assert.equal(historyData.campaigns[0].id, camp1.id);

    // Crear segunda convocatoria para medio año y verificar cierre automático al terminar el día del examen
    const create2 = await api(adminSession, "", "POST", {
      ...sampleCampaign,
      eyebrow: "Admisión 2030-II",
      examDate: "2030-08-15T09:00:00-05:00",
      bannerUrl: null,
    });
    assert.equal(create2.status, 201);
    const camp2 = (await create2.json()).data;
    campaignIds.push(camp2.id);
    assert.equal(
      (await api(adminSession, "/" + camp2.id + "/publish", "POST", { version: 1 })).status,
      200,
    );

    // La lectura pública oculta una convocatoria vencida sin escribir en la BD
    const pastExam = new Date("2020-01-01T09:00:00-05:00");
    await ctx.db.admissionCampaign.update({
      where: { id: camp2.id },
      data: { examDate: pastExam },
    });
    const hidden = await (await ctx.app.request("/api/v1/admissions/campaign")).json();
    assert.equal(hidden.data.campaign, null);
    assert.equal(
      (await ctx.db.admissionCampaign.findUnique({ where: { id: camp2.id } })).status,
      "published",
    );
    await ctx.db.admissionCampaign.update({
      where: { id: camp2.id },
      data: { examDate: new Date("2030-08-15T09:00:00-05:00") },
    });

    const campaignMaintenance = createAdmissionCampaignMaintenanceService(ctx.db);
    // El mismo día a las 22:00 Lima aún sigue vigente
    const sameDayNight = await campaignMaintenance.closeExpired(
      new Date("2030-08-15T22:00:00-05:00"),
    );
    assert.equal(sameDayNight.finished, 0);

    // Al día siguiente a las 00:05 Lima se cierra automáticamente y queda auditada
    const nextDay = await campaignMaintenance.closeExpired(new Date("2030-08-16T00:05:00-05:00"));
    assert.equal(nextDay.finished, 1);
    const camp2After = await ctx.db.admissionCampaign.findUnique({ where: { id: camp2.id } });
    assert.equal(camp2After.status, "finished");
    assert.equal(camp2After.published, false);
    assert.ok(camp2After.finishedAt);

    const autoAudit = await ctx.db.auditLog.findFirst({
      where: { action: "admission.campaign_auto_finished", targetId: camp2.id, actorId: null },
    });
    assert.ok(autoAudit);
  } finally {
    await ctx.db.auditLog.deleteMany({
      where: {
        targetId: { in: campaignIds },
        action: { startsWith: "admission." },
      },
    });
    await ctx.db.admissionCampaign.deleteMany({ where: { id: { in: campaignIds } } });
    await ctx.db.image.deleteMany({ where: { id: { in: imageIds } } });
    await ctx.db.admin.deleteMany({ where: { id: { in: adminIds } } });
    await ctx.db.$disconnect();
  }
});
