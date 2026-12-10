import assert from "node:assert/strict";
import test from "node:test";
import { moveItem, removeItemAt, updateItemAt } from "../src/helpers/listItems.js";
import { mediaPreviewUrl, mediaStatus, usageLabel } from "../src/helpers/mediaUsage.js";
import { auditActionInfo } from "../src/helpers/auditMeta.js";

test("listas editables: mover, quitar y actualizar sin mutar", () => {
  const list = [{ a: 1 }, { a: 2 }, { a: 3 }];
  assert.deepEqual(moveItem(list, 0, 2), [{ a: 2 }, { a: 3 }, { a: 1 }]);
  assert.equal(moveItem(list, 0, -1), list);
  assert.equal(moveItem(list, 2, 3), list);
  assert.deepEqual(removeItemAt(list, 1), [{ a: 1 }, { a: 3 }]);
  assert.deepEqual(updateItemAt(list, 1, { b: true })[1], { a: 2, b: true });
  assert.deepEqual(list, [{ a: 1 }, { a: 2 }, { a: 3 }]);
});

test("medios: estado, usos y vista previa tras reemplazo", () => {
  assert.equal(usageLabel({ type: "content", label: "Portada" }), "Contenido: Portada");
  assert.equal(usageLabel({ type: "otro", label: "X" }), "Uso: X");
  assert.equal(mediaStatus({ isPublished: true, usageCount: 2 }).variant, "success");
  assert.equal(mediaStatus({ isPublished: false, usageCount: 2 }).label, "En uso (2)");
  assert.equal(mediaStatus({ isPublished: false, usageCount: 0 }).label, "Sin uso");
  const item = { imageUrl: "/api/v1/media/abc", replacedAt: null };
  assert.equal(mediaPreviewUrl(item), "/api/v1/media/abc");
  assert.match(
    mediaPreviewUrl({ ...item, replacedAt: "2026-12-08T10:00:00.000Z" }),
    /^\/api\/v1\/media\/abc\?v=/,
  );
  assert.equal(auditActionInfo("image.deleted").severity, "danger");
  assert.equal(auditActionInfo("image.replaced").severity, "warning");
});

test("cada bloque de Contenido dice en qué página y sección se ve", async () => {
  const { CONTENT_LOCATIONS, contentLocations, defaultPublicSiteUrl, publicSiteHref } =
    await import("../src/helpers/contentLocations.js");
  const keys = [
    "site.contact", "home.hero", "home.stats", "home.agreements", "admissions.fees",
    "admissions.process", "about.identity", "about.timeline", "about.team", "alumni.stats",
    "alumni.graduates", "studentLife.wellbeing", "studentLife.activities",
    "studentLife.infrastructure", "privacy.policy",
  ];
  assert.deepEqual(Object.keys(CONTENT_LOCATIONS).sort(), [...keys].sort());
  for (const key of keys) {
    for (const location of contentLocations(key)) {
      assert.ok(location.page && location.section && location.path.startsWith("/"));
    }
  }
  assert.deepEqual(contentLocations("otro.bloque", ["Inicio"]), [
    { page: "Inicio", section: "", path: "" },
  ]);
  assert.equal(publicSiteHref("/student-life", "https://ipc.edu.pe/"), "https://ipc.edu.pe/student-life");
  assert.equal(publicSiteHref("", "https://ipc.edu.pe"), "");
  assert.equal(
    defaultPublicSiteUrl({ port: "5174", protocol: "http:", hostname: "localhost", origin: "x" }),
    "http://localhost:5173",
  );
  assert.equal(
    defaultPublicSiteUrl({ port: "", protocol: "https:", hostname: "ipc.edu.pe", origin: "https://ipc.edu.pe" }),
    "https://ipc.edu.pe",
  );
});
