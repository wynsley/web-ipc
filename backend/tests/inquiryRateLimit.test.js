import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { AppError, handleError } from "../src/middleware/errors.js";
import { createPublicInquiryRoutes } from "../src/modules/inquiries/inquiryRoutes.js";

const payload = {
  name: "Ana Torres",
  email: "ana@example.pe",
  phone: "987654321",
  district: "Celendín",
  career: "informatica",
  shift: "noche",
  message: "Quiero saber las fechas de admisión.",
  privacyAccepted: true,
};

function buildApp(createPublic) {
  const calls = { throttle: 0, release: 0 };
  const auth = {
    throttlePublicInquiry: async () => {
      calls.throttle += 1;
    },
    releasePublicInquiry: async () => {
      calls.release += 1;
    },
  };
  const app = new Hono();
  app.onError(handleError);
  app.route(
    "/inquiries",
    createPublicInquiryRoutes({ createPublic }, auth, () => "203.0.113.7"),
  );
  const send = (body) =>
    app.request("/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  return { calls, send };
}

test("un error del servidor devuelve el intento; los rechazos de la persona sí cuentan", async () => {
  const failing = buildApp(async () => {
    throw new Error("column does not exist");
  });
  assert.equal((await failing.send(payload)).status, 500);
  assert.deepEqual(failing.calls, { throttle: 1, release: 1 });

  const ok = buildApp(async () => ({ inquiry: { id: "x", status: "new" }, duplicate: false }));
  assert.equal((await ok.send({ ...payload, privacyAccepted: false })).status, 422);
  assert.equal((await ok.send(payload)).status, 201);
  assert.deepEqual(ok.calls, { throttle: 2, release: 0 });

  const conflict = buildApp(async () => {
    throw new AppError(409, "CONFLICT", "Conflicto");
  });
  assert.equal((await conflict.send(payload)).status, 409);
  assert.equal(conflict.calls.release, 0);
});
