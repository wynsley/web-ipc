import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { parseConfig } from "../src/config/env.js";
import { clearAuthCookies, sendTokens } from "../src/modules/auth/authCookies.js";

const base = {
  DATABASE_URL: "postgresql://user:pass@127.0.0.1:5432/ipc",
  JWT_SECRET: "a".repeat(64),
  MFA_ENCRYPTION_KEY: "b".repeat(64),
};

test("producción arranca con ADMIN_ORIGIN https y marca production", () => {
  const config = parseConfig({
    ...base,
    NODE_ENV: "production",
    ADMIN_ORIGIN: "https://admin.ipc.edu.pe",
  });
  assert.equal(config.production, true);
  assert.equal(config.origin, "https://admin.ipc.edu.pe");
});

test("producción rechaza ADMIN_ORIGIN http o el valor por defecto", () => {
  assert.throws(
    () => parseConfig({ ...base, NODE_ENV: "production", ADMIN_ORIGIN: "http://admin.ipc.edu.pe" }),
    /https:\/\//,
  );
  assert.throws(() => parseConfig({ ...base, NODE_ENV: "production" }), /https:\/\//);
});

test("desarrollo y pruebas no son producción y admiten http", () => {
  assert.equal(parseConfig(base).production, false);
  assert.equal(parseConfig({ ...base, NODE_ENV: "test" }).production, false);
  assert.equal(
    parseConfig({ ...base, NODE_ENV: "development", ADMIN_ORIGIN: "https://admin.ipc.edu.pe" })
      .production,
    false,
  );
});

test("NODE_ENV desconocido sigue siendo inválido", () => {
  assert.throws(() => parseConfig({ ...base, NODE_ENV: "staging" }), /Configuración inválida/);
});

const cookieApp = (production) => {
  const app = new Hono();
  const config = { production };
  app.post("/login", (c) =>
    sendTokens(
      c,
      { refreshToken: "token", sessionExpiresAt: new Date(Date.now() + 60_000), ok: true },
      config,
    ),
  );
  app.post("/logout", (c) => {
    clearAuthCookies(c, config);
    return c.body(null, 204);
  });
  return app;
};
const cookies = async (app, path) =>
  (await app.request(path, { method: "POST" })).headers.getSetCookie();

test("en producción la cookie de refresco y su borrado son Secure", async () => {
  const app = cookieApp(true);
  const [refresh] = await cookies(app, "/login");
  assert.match(refresh, /^ipc_refresh=token;/);
  assert.match(refresh, /; Secure/);
  assert.match(refresh, /; HttpOnly/);
  assert.match(refresh, /; SameSite=Strict/);
  const cleared = await cookies(app, "/logout");
  assert.equal(cleared.length, 2);
  for (const cookie of cleared) assert.match(cookie, /; Secure/);
});

test("fuera de producción la cookie de refresco no exige Secure", async () => {
  const [refresh] = await cookies(cookieApp(false), "/login");
  assert.doesNotMatch(refresh, /; Secure/);
});
