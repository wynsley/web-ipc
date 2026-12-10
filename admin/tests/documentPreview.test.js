import assert from "node:assert/strict";
import test from "node:test";
import { PREVIEW_ERROR, readPdfResponse } from "../src/helpers/documentPreview.js";

test("readPdfResponse devuelve el Blob del PDF cuando la respuesta es correcta", async () => {
  const response = new Response(new Uint8Array([37, 80, 68, 70]), {
    status: 200,
    headers: { "Content-Type": "application/pdf" },
  });
  const blob = await readPdfResponse(response);
  assert.equal(blob.type, "application/pdf");
  assert.equal(blob.size, 4);
});

test("readPdfResponse conserva el status para que authenticated() renueve ante 401", async () => {
  for (const status of [401, 404, 500]) {
    await assert.rejects(readPdfResponse(new Response(null, { status })), (error) => {
      assert.equal(error.status, status);
      assert.equal(error.message, PREVIEW_ERROR);
      return true;
    });
  }
});
