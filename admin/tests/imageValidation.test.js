import assert from "node:assert/strict";
import test from "node:test";
import {
  formatFileSize,
  MAX_IMAGE_BYTES,
  pickFileFromTransfer,
  validateLocalImageFile,
} from "../src/helpers/imageValidation.js";

test("validateLocalImageFile acepta JPG, PNG y WebP dentro del límite y rechaza formatos inválidos", () => {
  assert.equal(
    validateLocalImageFile({ type: "image/webp", size: 2048 }),
    "",
  );
  assert.equal(
    validateLocalImageFile({ type: "image/jpeg", size: MAX_IMAGE_BYTES }),
    "",
  );
  assert.ok(validateLocalImageFile({ type: "image/svg+xml", size: 120 }));
  assert.ok(validateLocalImageFile({ type: "image/png", size: 0 }));
  assert.ok(
    validateLocalImageFile({ type: "image/png", size: MAX_IMAGE_BYTES + 1 }),
  );
  assert.ok(validateLocalImageFile(null));
});

test("pickFileFromTransfer extrae archivos de drop y de portapapeles (Ctrl+V)", () => {
  const dropped = { name: "afiche.png", type: "image/png", size: 1000 };
  assert.equal(pickFileFromTransfer({ files: [dropped] }), dropped);

  const pasted = { name: "captura.png", type: "image/png", size: 2000 };
  assert.equal(
    pickFileFromTransfer({
      files: [],
      items: [
        { kind: "string", type: "text/plain" },
        { kind: "file", type: "image/png", getAsFile: () => pasted },
      ],
    }),
    pasted,
  );

  assert.equal(pickFileFromTransfer({ files: [], items: [] }), null);
});

test("formatFileSize formatea KB y MB de forma legible", () => {
  assert.equal(formatFileSize(51200), "50 KB");
  assert.equal(formatFileSize(1.5 * 1024 * 1024), "1.5 MB");
  assert.equal(formatFileSize(0), "");
});
