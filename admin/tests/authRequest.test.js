import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { sendApiRequest } from "../src/services/authRequest.js";
import {
  CLOCK_SKEW_MS,
  parseSession,
} from "../src/services/session/parseSession.js";

const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

function captureFetch(response = Response.json({ data: { ok: true } })) {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return response;
  };
  return calls;
}

test("todas las llamadas auth/* llevan timeout, también refresh y login", async () => {
  for (const path of [
    "auth/refresh",
    "auth/login",
    "auth/mfa/verify",
    "auth/csrf",
  ]) {
    const calls = captureFetch();
    await sendApiRequest(path, { method: "POST" }, 200);
    assert.ok(calls[0].options.signal instanceof AbortSignal, path);
    assert.equal(calls[0].options.credentials, "same-origin");
  }
});

test("las subidas fuera de auth/ no se cortan y se respeta una señal propia", async () => {
  let calls = captureFetch();
  await sendApiRequest("admin/documents/x/upload", { method: "POST" }, 200);
  assert.equal(calls[0].options.signal, undefined);
  const own = new AbortController().signal;
  calls = captureFetch();
  await sendApiRequest("auth/refresh", { method: "POST", signal: own }, 200);
  assert.equal(calls[0].options.signal, own);
});

test("un timeout o caída de red da un mensaje claro en vez de colgarse", async () => {
  globalThis.fetch = async () => {
    throw new DOMException("The operation timed out.", "TimeoutError");
  };
  await assert.rejects(
    sendApiRequest("auth/refresh", {}, 200),
    /No se pudo contactar/,
  );
});

test("los errores conservan status, código y el primer mensaje de campo", async () => {
  captureFetch(
    Response.json(
      {
        error: {
          code: "VALIDATION",
          message: "Datos inválidos",
          fields: { email: ["Correo no válido"] },
        },
      },
      { status: 422 },
    ),
  );
  await assert.rejects(sendApiRequest("auth/login", {}, 202), (error) => {
    assert.equal(error.status, 422);
    assert.equal(error.code, "VALIDATION");
    assert.equal(error.message, "Correo no válido");
    return true;
  });
});

test("parseSession resta el margen de reloj al vencimiento", () => {
  const before = Date.now();
  const session = parseSession({
    accessToken: "token",
    tokenType: "Bearer",
    csrfToken: "csrf",
    expiresIn: 600,
    admin: { id: "1", name: "Ana", role: "events" },
  });
  assert.ok(session.expiresAt - session.obtainedAt === 600_000 - CLOCK_SKEW_MS);
  assert.ok(session.obtainedAt >= before);
  assert.throws(
    () => parseSession({ accessToken: "t", tokenType: "Bearer" }),
    /sesión/,
  );
  assert.throws(
    () =>
      parseSession({
        accessToken: "token",
        tokenType: "Bearer",
        csrfToken: "csrf",
        expiresIn: 600,
        admin: { id: "1", name: "Ana", role: "superadmin" },
      }),
    /sesión/,
  );
});
