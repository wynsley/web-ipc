import assert from "node:assert/strict";
import test from "node:test";
import { ensureItemKeys, itemKey } from "../src/helpers/itemKeys.js";
import { areContentValuesEqual, cloneContentData } from "../src/helpers/contentMeta.js";

test("ensureItemKeys da un id estable que sobrevive a ediciones y reordenes", () => {
  const data = cloneContentData({ items: [{ title: "A" }, { title: "B" }] });
  const [a, b] = data.items.map((item, index) => itemKey(item, index));
  assert.notEqual(a, b);
  const edited = ensureItemKeys({ ...data, items: [{ ...data.items[1], title: "B2" }, data.items[0]] });
  assert.equal(itemKey(edited.items[0], 0), b);
  assert.equal(itemKey(edited.items[1], 1), a);
});

test("los ids no viajan a la API ni cambian las comparaciones", () => {
  const raw = { items: [{ title: "A", tags: [{ name: "x" }] }] };
  const draft = cloneContentData(raw);
  assert.equal(JSON.stringify(draft), JSON.stringify(raw));
  assert.ok(areContentValuesEqual(draft, raw));
});

test("los elementos nuevos reciben id y las listas de textos usan la posición", () => {
  const data = ensureItemKeys({ items: [{ title: "" }], lines: ["uno"] });
  assert.match(itemKey(data.items[0], 0), /^item-/);
  assert.equal(itemKey(data.lines[0], 0), "index-0");
});
