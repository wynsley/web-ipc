import assert from "node:assert/strict";
import test from "node:test";
import { cleanCareerDraft } from "../src/helpers/careerDraft.js";

test("cleanCareerDraft quita cursos y ámbitos vacíos sin tocar el resto", () => {
  const draft = {
    title: "Contabilidad",
    workplaces: ["Bancos", "  ", ""],
    curriculumCycles: [
      { title: "PRIMER CICLO", courses: ["Matemática Básica", "", "Ética "] },
      { title: "SEGUNDO CICLO", courses: [""] },
    ],
  };
  const clean = cleanCareerDraft(draft);
  assert.deepEqual(clean.workplaces, ["Bancos"]);
  assert.deepEqual(clean.curriculumCycles[0].courses, [
    "Matemática Básica",
    "Ética ",
  ]);
  assert.deepEqual(clean.curriculumCycles[1].courses, []);
  assert.equal(clean.title, "Contabilidad");
  assert.deepEqual(draft.workplaces, ["Bancos", "  ", ""]);
  assert.equal(cleanCareerDraft(null), null);
});
