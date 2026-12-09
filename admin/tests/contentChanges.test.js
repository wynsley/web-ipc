import assert from "node:assert/strict";
import test from "node:test";
import {
  countChanges,
  diffList,
  liveContentData,
  summarizeChanges,
} from "../src/helpers/contentChanges.js";

const pillar = (title, description = `Texto de ${title}`, iconKey = "heart") => ({
  title,
  description,
  iconKey,
});

const statusesOf = (result) => result.statuses.map((entry) => entry.status);

test("diffList marca como nuevo lo añadido al final", () => {
  const base = [pillar("Convivencia"), pillar("Orientación")];
  const draft = [...base, pillar("sdafsf", "fasdfasd")];
  const result = diffList(base, draft);
  assert.deepEqual(statusesOf(result), ["same", "same", "new"]);
  assert.deepEqual(result.removed, []);
});

test("diffList detecta una edición en su sitio", () => {
  const base = [pillar("Convivencia"), pillar("Orientación")];
  const draft = [base[0], { ...base[1], title: "Orientación vocacional" }];
  const result = diffList(base, draft);
  assert.deepEqual(statusesOf(result), ["same", "modified"]);
  assert.equal(result.statuses[1].baseIndex, 1);
});

test("diffList conserva el eliminado y dónde restaurarlo", () => {
  const base = [pillar("A uno"), pillar("B dos"), pillar("C tres")];
  const draft = [base[0], base[2]];
  const result = diffList(base, draft);
  assert.deepEqual(statusesOf(result), ["same", "same"]);
  assert.equal(result.removed.length, 1);
  assert.equal(result.removed[0].baseIndex, 1);
  assert.equal(result.removed[0].insertAt, 1);
});

test("diffList no confunde una edición con el eliminado de al lado", () => {
  const base = [pillar("Alfa"), pillar("Beta"), pillar("Gamma", "Texto gamma", "smile")];
  const draft = [base[0], { ...base[2], title: "Gamma nueva" }];
  const result = diffList(base, draft);
  assert.deepEqual(statusesOf(result), ["same", "modified"]);
  assert.equal(result.statuses[1].baseIndex, 2);
  assert.deepEqual(result.removed.map((entry) => entry.baseIndex), [1]);
});

test("diffList une un cambio de orden como movido", () => {
  const base = [pillar("Alfa"), pillar("Beta"), pillar("Gamma")];
  const draft = [base[1], base[0], base[2]];
  const result = diffList(base, draft);
  assert.ok(statusesOf(result).includes("moved"));
  assert.ok(!statusesOf(result).includes("new"));
  assert.deepEqual(result.removed, []);
});

test("diffList: un elemento vacío recién añadido no reemplaza a un eliminado", () => {
  const base = [pillar("Alfa"), pillar("Beta")];
  const draft = [base[0], pillar("", "")];
  const result = diffList(base, draft);
  assert.deepEqual(statusesOf(result), ["same", "new"]);
  assert.equal(result.removed[0].insertAt, 1);
});

test("diffList empareja textos sueltos editados por palabras compartidas", () => {
  const base = ["Copia del DNI", "Certificado de estudios"];
  const draft = ["Copia del DNI vigente", "Certificado de estudios"];
  assert.deepEqual(statusesOf(diffList(base, draft)), ["modified", "same"]);
});

test("summarizeChanges cuenta listas y campos sueltos", () => {
  const base = { title: "Bienestar", items: [pillar("Alfa"), pillar("Beta")] };
  const draft = {
    title: "Bienestar estudiantil",
    items: [{ ...base.items[0], description: "Otro texto de Alfa" }, pillar("Nuevo", "Otro pilar", "compass")],
  };
  const summary = summarizeChanges(base, draft);
  assert.deepEqual(summary, { added: 1, modified: 1, moved: 0, removed: 1, fields: 1 });
  assert.equal(countChanges(summary), 4);
  assert.equal(countChanges(summarizeChanges(base, base)), 0);
});

test("liveContentData usa lo publicado y, si no hay, el contenido base", () => {
  assert.deepEqual(
    liveContentData({ isPublished: true, publishedData: { a: 1 }, defaultData: { a: 0 } }),
    { a: 1 },
  );
  assert.deepEqual(liveContentData({ isPublished: false, defaultData: { a: 0 } }), { a: 0 });
});

test("describeItem usa el título o el nombre del elemento", async () => {
  const { describeItem } = await import("../src/helpers/contentChanges.js");
  assert.equal(describeItem({ title: " Convivencia " }), "Convivencia");
  assert.equal(describeItem({ name: "Ana Pérez" }), "Ana Pérez");
  assert.equal(describeItem("Copia del DNI"), "Copia del DNI");
  assert.equal(describeItem({ title: "" }), "(sin título)");
});

test("describeChanges nombra los elementos afectados", async () => {
  const { describeChanges } = await import("../src/helpers/contentChanges.js");
  const base = { title: "A", items: [pillar("Alfa"), pillar("Beta"), pillar("Gamma", "Texto gamma", "smile")] };
  const draft = { title: "B", items: [pillar("Alfa"), { ...base.items[2], title: "Gamma nueva" }, pillar("Delta", "Otro", "compass")] };
  assert.deepEqual(describeChanges(base, draft), [
    "Nuevo: «Delta»",
    "Modificado: «Gamma nueva»",
    "Se eliminará: «Beta»",
    "1 texto general modificado (títulos, introducciones o datos sueltos)",
  ]);
  assert.deepEqual(describeChanges(base, base), []);
});
