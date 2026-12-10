import assert from "node:assert/strict";
import test from "node:test";
import { buildPendingItems, hasActionablePending } from "../src/helpers/dashboardPending.js";

test("buildPendingItems omite ceros, ordena por urgencia y usa singular o plural", () => {
  const items = buildPendingItems({
    eventsThisWeek: 1,
    inquiriesNew: 3,
    inquiriesOverdue: 1,
    contentDrafts: 0,
  });
  assert.deepEqual(
    items.map((item) => item.key),
    ["inquiriesOverdue", "inquiriesNew", "eventsThisWeek"],
  );
  assert.equal(items[0].label, "consulta nueva lleva más de 24 h sin atender");
  assert.equal(items[1].label, "consultas nuevas por atender");
  assert.equal(items[1].to, "/admision/consultas");
  assert.equal(buildPendingItems(null).length, 0);
});

test("hasActionablePending ignora los avisos informativos", () => {
  assert.equal(hasActionablePending(buildPendingItems({ mediaUnused: 4 })), false);
  assert.equal(hasActionablePending(buildPendingItems({ careerDrafts: 1 })), true);
});
