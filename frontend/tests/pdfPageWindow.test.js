import assert from "node:assert/strict";
import test from "node:test";
import { isPageInWindow } from "../src/helpers/pdfPageWindow.js";

test("el visor solo dibuja la página actual, la anterior y las dos siguientes", () => {
  const drawn = (current, total) =>
    Array.from({ length: total }, (_, i) => i + 1).filter((page) => isPageInWindow(page, current));
  assert.deepEqual(drawn(1, 40), [1, 2, 3]);
  assert.deepEqual(drawn(10, 40), [9, 10, 11, 12]);
  assert.deepEqual(drawn(40, 40), [39, 40]);
});
