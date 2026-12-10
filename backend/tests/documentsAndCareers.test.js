import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import sharp from "sharp";
import { createJwtContext } from "./helpers/jwtContext.js";
import { finishTestLogin } from "./helpers/mfaLogin.js";
import { createImageMaintenanceRepository } from "../src/modules/media/imageMaintenanceRepository.js";

const SAMPLE_PDF = Buffer.from(
  "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<<>>\n%%EOF\n",
  "utf8",
);
const SAMPLE_PDF_V2 = Buffer.from(
  "%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\ntrailer\n<<>>\n%%EOF\n",
  "utf8",
);

async function createActiveStaff(ctx, adminSession, adminIds, name, email, role) {
  const regRes = await ctx.request(
    "/register",
    { name, email, role, ...(await ctx.proof(adminSession)) },
    adminSession,
  );
  assert.equal(regRes.status, 201);
  const invited = (await regRes.json()).data;
  adminIds.push(invited.admin.id);
  const password = randomBytes(24).toString("hex");
  assert.equal(
    (await ctx.request("/activate", { token: invited.activationToken, password })).status,
    200,
  );
  const begin = await ctx.request("/login", { email, password });
  return ctx.read(await finishTestLogin(begin, ctx.request, ctx.db, ctx.config, email));
}

test("Documentos PDF: permisos solo admin, validación %PDF, vista previa privada, publicación con ETag y borrado seguro", async () => {
  const ctx = await createJwtContext();
  const adminIds = [];
  const slotKey = "administration.study_plan";

  try {
    const adminSession = await ctx.login();
    const eventsSession = await createActiveStaff(
      ctx,
      adminSession,
      adminIds,
      "Eventos Doc",
      "doc-events@example.test",
      "events",
    );

    const headers = (session) => ({
      Authorization: "Bearer " + session.accessToken,
      "X-IPC-Client": "admin",
      "X-CSRF-Token": session.csrf,
    });

    const uploadPdf = (session, bytes, fileName = "plan-oficial.pdf") => {
      const form = new FormData();
      form.append("file", new File([bytes], fileName, { type: "application/pdf" }));
      return ctx.app.request(`/api/v1/admin/documents/${slotKey}/upload`, {
        method: "POST",
        headers: headers(session),
        body: form,
      });
    };

    // Sin sesión -> 401; rol events -> 403
    assert.equal((await ctx.app.request("/api/v1/admin/documents")).status, 401);
    assert.equal(
      (await ctx.app.request("/api/v1/admin/documents", { headers: headers(eventsSession) }))
        .status,
      403,
    );
    assert.equal((await uploadPdf(eventsSession, SAMPLE_PDF)).status, 403);

    // Público vacío al inicio; descarga sin archivo -> 404
    assert.deepEqual(
      (await (await ctx.app.request("/api/v1/documents")).json()).data.documents,
      {},
    );
    assert.equal((await ctx.app.request(`/api/v1/documents/${slotKey}/file`)).status, 404);

    // Catálogo de 11 ranuras oficiales
    const listRes = await ctx.app.request("/api/v1/admin/documents", {
      headers: headers(adminSession),
    });
    assert.equal(listRes.status, 200);
    const listData = (await listRes.json()).data;
    assert.equal(listData.items.length, 11);
    assert.equal(listData.counts.careers, 8);
    assert.equal(listData.counts.alumni, 3);

    // Rechaza archivo disfrazado (HTML con extensión .pdf) y PDF incompleto (sin %%EOF)
    assert.equal(
      (await uploadPdf(adminSession, Buffer.from("<html>evil</html>"), "falso.pdf")).status,
      422,
    );
    assert.equal(
      (await uploadPdf(adminSession, Buffer.from("%PDF-1.4 truncado"), "roto.pdf")).status,
      422,
    );

    // Subir PDF válido -> borrador privado (404 público, 200 admin Bearer)
    const up1 = await uploadPdf(adminSession, SAMPLE_PDF, "Plan Estudios 2027.pdf");
    assert.equal(up1.status, 200);
    const doc1 = (await up1.json()).data;
    assert.equal(doc1.status, "draft");
    assert.equal(doc1.fileName, "Plan-Estudios-2027.pdf");
    assert.equal(doc1.version, 1);

    assert.equal((await ctx.app.request(`/api/v1/documents/${slotKey}/file`)).status, 404);
    const privatePreview = await ctx.app.request(`/api/v1/documents/${slotKey}/file`, {
      headers: { Authorization: "Bearer " + adminSession.accessToken },
    });
    assert.equal(privatePreview.status, 200);
    assert.equal(privatePreview.headers.get("content-type"), "application/pdf");
    assert.equal(privatePreview.headers.get("cache-control"), "private, no-store");

    // Editar metadatos con control de versión
    const patchRes = await ctx.app.request(`/api/v1/admin/documents/${slotKey}`, {
      method: "PATCH",
      headers: { ...headers(adminSession), "Content-Type": "application/json" },
      body: JSON.stringify({
        version: doc1.version,
        title: "Plan de estudios oficial 2027",
        description: "Plan oficial vigente aprobado para Administración de Empresas.",
      }),
    });
    assert.equal(patchRes.status, 200);
    const doc2 = (await patchRes.json()).data;
    assert.equal(doc2.version, 2);

    // Publicar -> visible en público con ETag y 304
    const pubRes = await ctx.app.request(`/api/v1/admin/documents/${slotKey}/publish`, {
      method: "POST",
      headers: { ...headers(adminSession), "Content-Type": "application/json" },
      body: JSON.stringify({ version: doc2.version }),
    });
    assert.equal(pubRes.status, 200);
    let doc3 = (await pubRes.json()).data;
    assert.equal(doc3.published, true);

    const publicManifest = (await (await ctx.app.request("/api/v1/documents")).json()).data;
    assert.equal(publicManifest.documents[slotKey].title, "Plan de estudios oficial 2027");

    const publicFile = await ctx.app.request(`/api/v1/documents/${slotKey}/file`);
    assert.equal(publicFile.status, 200);
    const etag = publicFile.headers.get("etag");
    assert.ok(etag);
    assert.equal(publicFile.headers.get("content-security-policy"), "sandbox");
    const download = await ctx.app.request(`/api/v1/documents/${slotKey}/file?download=1`);
    assert.match(download.headers.get("content-disposition"), /^attachment;/);
    assert.equal(
      (
        await ctx.app.request(`/api/v1/documents/${slotKey}/file`, {
          headers: { "If-None-Match": etag },
        })
      ).status,
      304,
    );

    // Subir sobre un PDF publicado deja la nueva versión pendiente: la web
    // sigue sirviendo la actual hasta publicarla.
    const json = (body) => ({
      method: "POST",
      headers: { ...headers(adminSession), "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const pendingRes = await uploadPdf(adminSession, SAMPLE_PDF_V2, "plan-v2.pdf");
    assert.equal(pendingRes.status, 200);
    const pendingDoc = (await pendingRes.json()).data;
    assert.equal(pendingDoc.published, true);
    assert.equal(pendingDoc.hasPendingFile, true);
    assert.equal(pendingDoc.sha256, doc3.sha256);
    const stillLive = await ctx.app.request(`/api/v1/documents/${slotKey}/file`);
    assert.equal(stillLive.headers.get("etag"), etag);
    assert.deepEqual(Buffer.from(await stillLive.arrayBuffer()), SAMPLE_PDF);
    assert.equal(
      (await ctx.app.request(`/api/v1/documents/${slotKey}/file?pending=1`)).status,
      404,
    );
    const pendingFile = await ctx.app.request(`/api/v1/documents/${slotKey}/file?pending=1`, {
      headers: headers(adminSession),
    });
    assert.equal(pendingFile.status, 200);
    assert.equal(pendingFile.headers.get("cache-control"), "private, no-store");
    assert.deepEqual(Buffer.from(await pendingFile.arrayBuffer()), SAMPLE_PDF_V2);

    // Descartar la nueva versión deja todo como estaba
    const discardRes = await ctx.app.request(`/api/v1/admin/documents/${slotKey}/pending`, {
      ...json({ version: pendingDoc.version }),
      method: "DELETE",
    });
    assert.equal(discardRes.status, 200);
    const discarded = (await discardRes.json()).data;
    assert.equal(discarded.hasPendingFile, false);
    assert.equal(discarded.published, true);
    assert.equal(
      (await ctx.app.request(`/api/v1/documents/${slotKey}/file`)).headers.get("etag"),
      etag,
    );

    // Publicar la nueva versión la pone en la web sin retirar el documento
    const pending2 = (await (await uploadPdf(adminSession, SAMPLE_PDF_V2, "plan-v2.pdf")).json())
      .data;
    const swapRes = await ctx.app.request(
      `/api/v1/admin/documents/${slotKey}/publish`,
      json({ version: pending2.version }),
    );
    assert.equal(swapRes.status, 200);
    const swapped = (await swapRes.json()).data;
    assert.equal(swapped.published, true);
    assert.equal(swapped.hasPendingFile, false);
    assert.notEqual(swapped.sha256, doc3.sha256);
    const newLive = await ctx.app.request(`/api/v1/documents/${slotKey}/file`);
    assert.deepEqual(Buffer.from(await newLive.arrayBuffer()), SAMPLE_PDF_V2);
    const swappedRow = await ctx.db.document.findUnique({ where: { slotKey } });
    assert.equal(swappedRow.pendingStorageKey, null);
    // Ya publicado y sin versión pendiente: publicar otra vez es un conflicto
    assert.equal(
      (
        await ctx.app.request(
          `/api/v1/admin/documents/${slotKey}/publish`,
          json({ version: swapped.version }),
        )
      ).status,
      409,
    );
    doc3 = swapped;

    // No se puede borrar mientras esté publicado (409)
    assert.equal(
      (
        await ctx.app.request(`/api/v1/admin/documents/${slotKey}`, {
          method: "DELETE",
          headers: { ...headers(adminSession), "Content-Type": "application/json" },
          body: JSON.stringify({ version: doc3.version }),
        })
      ).status,
      409,
    );

    // Retirar a borrador, reemplazar el PDF en privado y eliminar definitivamente
    const unpubRes = await ctx.app.request(`/api/v1/admin/documents/${slotKey}/unpublish`, {
      method: "POST",
      headers: { ...headers(adminSession), "Content-Type": "application/json" },
      body: JSON.stringify({ version: doc3.version }),
    });
    assert.equal(unpubRes.status, 200);
    assert.equal((await ctx.app.request(`/api/v1/documents/${slotKey}/file`)).status, 404);

    const up2 = await uploadPdf(adminSession, SAMPLE_PDF, "plan-v1.pdf");
    assert.equal(up2.status, 200);
    const doc5 = (await up2.json()).data;
    assert.notEqual(doc5.sha256, doc3.sha256);
    assert.equal(doc5.published, false);

    assert.equal(
      (
        await ctx.app.request(`/api/v1/admin/documents/${slotKey}`, {
          method: "DELETE",
          headers: { ...headers(adminSession), "Content-Type": "application/json" },
          body: JSON.stringify({ version: doc5.version }),
        })
      ).status,
      204,
    );
    assert.equal((await ctx.app.request(`/api/v1/documents/${slotKey}/file`)).status, 404);
  } finally {
    await ctx.db.auditLog.deleteMany({ where: { action: { startsWith: "document." } } });
    await ctx.db.document.deleteMany({ where: { slotKey } });
    if (adminIds.length) await ctx.db.admin.deleteMany({ where: { id: { in: adminIds } } });
    await ctx.db.$disconnect();
  }
});

test("Carreras: catálogo de 4 carreras, permisos solo admin, borrador/publicación, portada local y concurrencia", async () => {
  const ctx = await createJwtContext();
  const adminIds = [];
  const imageIds = [];
  const slug = "administration";

  try {
    const adminSession = await ctx.login();
    const admissionsSession = await createActiveStaff(
      ctx,
      adminSession,
      adminIds,
      "Admisión Carrera",
      "career-adm@example.test",
      "admissions",
    );

    const api = (session, path, method = "GET", input) =>
      ctx.app.request("/api/v1/admin/careers" + path, {
        method,
        headers: {
          Authorization: "Bearer " + session.accessToken,
          "Content-Type": "application/json",
          "X-IPC-Client": "admin",
          "X-CSRF-Token": session.csrf,
        },
        ...(input !== undefined && { body: JSON.stringify(input) }),
      });

    assert.equal((await ctx.app.request("/api/v1/admin/careers")).status, 401);
    assert.equal((await api(admissionsSession, "")).status, 403);
    assert.equal((await api(adminSession, "/carrera-inexistente")).status, 404);

    // Límite de cuerpo de 64 KiB (A-01): 20 KiB llega a validación, 70 KiB se rechaza
    for (const [size, expected] of [
      [20 * 1024, 422],
      [70 * 1024, 413],
    ]) {
      const response = await api(adminSession, `/${slug}`, "PATCH", {
        version: 0,
        data: { padding: "a".repeat(size) },
      });
      assert.equal(response.status, expected);
    }

    // Listado inicial con las 4 carreras oficiales
    const listData = (await (await api(adminSession, "")).json()).data;
    assert.equal(listData.items.length, 4);
    const adminDefault = listData.items.find((c) => c.slug === slug).defaultData;

    // Subir foto de portada para la carrera
    const uploadCover = async (background) => {
      const pixels = await sharp({
        create: { width: 32, height: 32, channels: 3, background },
      })
        .png()
        .toBuffer();
      const form = new FormData();
      form.append("image", new File([pixels], "portada.png", { type: "image/png" }));
      const upImg = await ctx.app.request("/api/v1/admin/images", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + adminSession.accessToken,
          "X-IPC-Client": "admin",
          "X-CSRF-Token": adminSession.csrf,
        },
        body: form,
      });
      assert.equal(upImg.status, 201);
      const url = (await upImg.json()).data.imageUrl;
      imageIds.push(url.split("/").pop());
      return url;
    };
    const coverImageUrl = await uploadCover("blue");

    // Guardar borrador -> carrera no pública y portada sigue privada (404)
    const draftPayload = {
      ...adminDefault,
      shortSummary: "Resumen actualizado en borrador para Administración de Empresas.",
      coverImageUrl,
    };
    const draftRes = await api(adminSession, `/${slug}`, "PATCH", {
      version: 0,
      data: draftPayload,
    });
    assert.equal(draftRes.status, 200);
    const draftCareer = (await draftRes.json()).data;
    assert.equal(draftCareer.status, "draft");
    assert.equal(draftCareer.hasDraftChanges, true);
    assert.equal((await ctx.app.request(`/api/v1/careers/${slug}`)).status, 404);
    assert.equal((await ctx.app.request(coverImageUrl)).status, 404);

    // Concurrencia optimista: versión obsoleta -> 409
    assert.equal(
      (await api(adminSession, `/${slug}`, "PATCH", { version: 0, data: draftPayload })).status,
      409,
    );

    // Publicar -> visible en público y portada se vuelve pública (200)
    const pubRes = await api(adminSession, `/${slug}/publish`, "POST", {
      version: draftCareer.version,
    });
    assert.equal(pubRes.status, 200);
    const publishedCareer = (await pubRes.json()).data;
    assert.equal(publishedCareer.published, true);
    assert.equal(publishedCareer.hasDraftChanges, false);

    const publicAll = (await (await ctx.app.request("/api/v1/careers")).json()).data;
    assert.equal(
      publicAll.careers[slug].shortSummary,
      "Resumen actualizado en borrador para Administración de Empresas.",
    );
    assert.equal((await ctx.app.request(coverImageUrl)).status, 200);

    // Borrador con otra portada: la publicada sigue visible y la del borrador privada (C-03)
    const draftCoverUrl = await uploadCover("red");
    const draft2 = (
      await (
        await api(adminSession, `/${slug}`, "PATCH", {
          version: publishedCareer.version,
          data: { ...draftPayload, coverImageUrl: draftCoverUrl, duration: "4 años (borrador)" },
        })
      ).json()
    ).data;
    assert.equal(draft2.hasDraftChanges, true);
    assert.equal((await ctx.app.request(coverImageUrl)).status, 200);
    assert.equal((await ctx.app.request(draftCoverUrl)).status, 404);
    const stillPublic = (await (await ctx.app.request(`/api/v1/careers/${slug}`)).json()).data;
    assert.equal(stillPublic.data.coverImageUrl, coverImageUrl);

    // La limpieza no reclama ni la portada publicada ni la del borrador
    const maintenance = createImageMaintenanceRepository(ctx.db);
    const farFuture = new Date(Date.now() + 365 * 24 * 60 * 60_000);
    for (const url of [coverImageUrl, draftCoverUrl]) {
      const id = url.split("/").pop();
      assert.equal(await maintenance.claim(id, new Date(), farFuture), null);
      const image = await ctx.db.image.findUnique({ where: { id } });
      assert.equal(image.orphanedAt, null);
      assert.equal(image.deletedAt, null);
    }

    const discarded = (
      await (
        await api(adminSession, `/${slug}/discard-draft`, "POST", { version: draft2.version })
      ).json()
    ).data;
    assert.equal(discarded.hasDraftChanges, false);
    assert.equal(discarded.draftData.duration, "3 años");
    assert.equal(discarded.draftData.coverImageUrl, coverImageUrl);
    assert.equal((await ctx.app.request(coverImageUrl)).status, 200);
  } finally {
    await ctx.db.auditLog.deleteMany({ where: { action: { startsWith: "career." } } });
    await ctx.db.career.deleteMany({ where: { slug } });
    if (imageIds.length) await ctx.db.image.deleteMany({ where: { id: { in: imageIds } } });
    if (adminIds.length) await ctx.db.admin.deleteMany({ where: { id: { in: adminIds } } });
    await ctx.db.$disconnect();
  }
});
