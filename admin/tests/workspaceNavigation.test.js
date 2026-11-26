import assert from "node:assert/strict";
import test from "node:test";
import { groupAreasForRole } from "../src/helpers/workspaceNavigation.js";

const SAMPLE_AREAS = [
  { slug: "contenido", group: "site", roles: ["admin"] },
  { slug: "admision", group: "operations", roles: ["admin", "admissions"] },
  { slug: "convocatoria", group: "operations", roles: ["admin", "admissions"] },
  { slug: "eventos", group: "operations", roles: ["admin", "events"] },
  { slug: "cuentas", group: "governance", roles: ["admin"] },
  { slug: "auditoria", group: "governance", roles: ["admin"] },
];

test("groupAreasForRole separa en 3 bloques claros para admin y mantiene orden", () => {
  const result = groupAreasForRole(SAMPLE_AREAS, "admin");
  assert.equal(result.showGroupHeadings, true);
  assert.deepEqual(
    result.groups.map((g) => g.id),
    ["site", "operations", "governance"],
  );
  assert.deepEqual(
    result.groups[1].areas.map((a) => a.slug),
    ["admision", "convocatoria", "eventos"],
  );
});

test("groupAreasForRole muestra vista limpia sin encabezados redundantes para roles operativos", () => {
  const admissions = groupAreasForRole(SAMPLE_AREAS, "admissions");
  assert.equal(admissions.showGroupHeadings, false);
  assert.equal(admissions.groups.length, 1);
  assert.deepEqual(
    admissions.groups[0].areas.map((a) => a.slug),
    ["admision", "convocatoria"],
  );

  const events = groupAreasForRole(SAMPLE_AREAS, "events");
  assert.equal(events.showGroupHeadings, false);
  assert.equal(events.groups.length, 1);
  assert.deepEqual(
    events.groups[0].areas.map((a) => a.slug),
    ["eventos"],
  );
});
