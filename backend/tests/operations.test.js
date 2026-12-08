import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { errorLogFields } from "../src/infrastructure/logging.js";
import { scheduleJob } from "../src/jobs/scheduleJob.js";
import { createAuthMaintenanceService } from "../src/modules/auth/authMaintenanceService.js";
import { createHealthRoutes } from "../src/modules/health/healthRoutes.js";
import { createJwtContext } from "./helpers/jwtContext.js";

function captureConsole(method) {
  const original = console[method];
  const lines = [];
  console[method] = (line) => lines.push(JSON.parse(line));
  return { lines, restore: () => (console[method] = original) };
}

test("los logs de error incluyen nombre y código, nunca el mensaje", () => {
  const prismaError = Object.assign(new Error("password=secreta SELECT *"), {
    name: "PrismaClientKnownRequestError",
    code: "P2024",
  });
  assert.deepEqual(errorLogFields(prismaError), {
    errorName: "PrismaClientKnownRequestError",
    errorCode: "P2024",
  });
  assert.deepEqual(errorLogFields(Object.assign(new Error("x"), { code: "ENOSPC" })), {
    errorName: "Error",
    errorCode: "ENOSPC",
  });
  assert.deepEqual(errorLogFields(undefined), {});
  assert.deepEqual(errorLogFields({ code: { nested: true } }), {});
});

test("un job fallido registra su código de error y se puede detener", async () => {
  const capture = captureConsole("error");
  try {
    const failure = Object.assign(new Error("detalle interno"), { code: "EACCES" });
    const stop = scheduleJob({
      event: "test.job",
      task: () => Promise.reject(failure),
      firstDelayMs: 0,
      intervalMs: 60_000,
      shouldLog: () => true,
    });
    await new Promise((resolve) => setTimeout(resolve, 20));
    await stop();
    assert.deepEqual(capture.lines, [
      { event: "test.job_failed", errorName: "Error", errorCode: "EACCES" },
    ]);
  } finally {
    capture.restore();
  }
});

test("GET /api/v1/health responde 200 con la BD y 503 sin ella", async () => {
  const ok = await createHealthRoutes({ $queryRaw: async () => [{ "?column?": 1 }] }).request("/");
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("cache-control"), "no-store");
  assert.deepEqual(await ok.json(), { status: "ok", database: "ok" });

  const capture = captureConsole("error");
  try {
    const down = await createHealthRoutes({
      $queryRaw: async () => {
        throw Object.assign(new Error("connect ECONNREFUSED 10.0.0.5"), { code: "P1001" });
      },
    }).request("/");
    assert.equal(down.status, 503);
    const body = await down.text();
    assert.doesNotMatch(body, /ECONNREFUSED|10\.0\.0\.5/);
    assert.equal(capture.lines[0].errorCode, "P1001");
  } finally {
    capture.restore();
  }
});

test("la limpieza diaria borra filas de autenticación vencidas y conserva las vigentes", async () => {
  const ctx = await createJwtContext();
  try {
    const now = new Date();
    const ago = (ms) => new Date(now.getTime() - ms);
    const ahead = (ms) => new Date(now.getTime() + ms);
    const DAY = 24 * 60 * 60_000;
    const admin = await ctx.db.admin.findFirst({ where: { email: "jwt@example.test" } });
    const hash = () => randomBytes(32).toString("hex");
    await ctx.fresh();
    await ctx.db.mfaChallenge.deleteMany({ where: { adminId: admin.id } });

    const session = (data) =>
      ctx.db.session.create({
        data: { adminId: admin.id, expiresAt: ahead(DAY), lastSeenAt: now, ...data },
      });
    const live = await session({});
    const expired = await session({ expiresAt: ago(2 * DAY) });
    const revoked = await session({ revokedAt: ago(2 * DAY) });
    const idle = await session({ lastSeenAt: ago(3 * DAY) });
    const recentlyRevoked = await session({ revokedAt: ago(60_000) });
    await ctx.db.refreshToken.create({ data: { sessionId: expired.id, tokenHash: hash() } });

    await ctx.db.authRateLimit.createMany({
      data: [
        { key: hash(), hits: 3, expiresAt: ago(1000) },
        { key: hash(), hits: 1, expiresAt: ahead(60_000) },
      ],
    });
    const challenge = (expiresAt) =>
      ctx.db.mfaChallenge.create({
        data: { adminId: admin.id, tokenHash: hash(), passwordVersion: hash(), expiresAt },
      });
    await challenge(ago(2 * DAY));
    const liveChallenge = await challenge(ahead(60_000));

    const pending = await ctx.db.activation.create({
      data: { adminId: admin.id, tokenHash: hash(), expiresAt: ago(10 * DAY) },
    });
    await ctx.db.activation.create({
      data: { adminId: admin.id, tokenHash: hash(), expiresAt: ago(9 * DAY), usedAt: ago(9 * DAY) },
    });

    const result = await createAuthMaintenanceService(ctx.db).purgeExpired(now);
    assert.deepEqual(result, { rateLimits: 1, sessions: 3, mfaChallenges: 1, activations: 1 });

    const remaining = await ctx.db.session.findMany({ select: { id: true } });
    assert.deepEqual(remaining.map((row) => row.id).sort(), [live.id, recentlyRevoked.id].sort());
    assert.equal(await ctx.db.refreshToken.count({ where: { sessionId: expired.id } }), 0);
    assert.equal(await ctx.db.authRateLimit.count(), 1);
    assert.deepEqual(
      (await ctx.db.mfaChallenge.findMany({ where: { adminId: admin.id } })).map((row) => row.id),
      [liveChallenge.id],
    );
    // La activación sin usar se conserva: marca la cuenta como «pendiente».
    assert.ok(await ctx.db.activation.findUnique({ where: { id: pending.id } }));
  } finally {
    await ctx.fresh();
    await ctx.db.activation.deleteMany();
    await ctx.db.$disconnect();
  }
});
