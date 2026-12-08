import assert from "node:assert/strict";
import { after, test } from "node:test";
import "../src/services/session/sessionTimers.js";
import {
  applySession,
  getLastActivityAt,
  getSession,
  setLastActivityAt,
} from "../src/services/session/sessionStore.js";

// Otra pestaña del panel: mismo canal que usa sessionChannel.js.
const otherTab = new BroadcastChannel("ipc-admin-auth");
after(() => otherTab.close());

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));
const session = (obtainedAt) => ({
  admin: { id: "1", name: "Ana", role: "admin" },
  accessToken: "token-" + obtainedAt,
  csrfToken: "csrf",
  obtainedAt,
  expiresAt: obtainedAt + 600_000,
});

test("una renovación en otra pestaña no cuenta como actividad", async () => {
  const idleSince = Date.now() - 20 * 60_000;
  setLastActivityAt(idleSince);
  otherTab.postMessage({
    type: "session",
    session: session(Date.now()),
    activityAt: idleSince,
  });
  await tick();
  assert.equal(getLastActivityAt(), idleSince);
  assert.ok(getSession());
});

test("la interacción real de otra pestaña sí se comparte", async () => {
  const idleSince = Date.now() - 20 * 60_000;
  setLastActivityAt(idleSince);
  const now = Date.now();
  otherTab.postMessage({
    type: "session",
    session: session(now),
    activityAt: now,
  });
  await tick();
  assert.equal(getLastActivityAt(), now);
  otherTab.postMessage({ type: "activity", at: now + 1000 });
  await tick();
  assert.equal(getLastActivityAt(), now + 1000);
});

test("cerrar sesión en otra pestaña la cierra aquí con el aviso", async () => {
  const notices = [];
  const { observeSession } =
    await import("../src/services/session/sessionStore.js");
  const stop = observeSession(({ notice }) => notices.push(notice));
  otherTab.postMessage({ type: "logout", notice: "La sesión ha vencido." });
  await tick();
  stop();
  assert.equal(getSession(), null);
  assert.deepEqual(notices, ["La sesión ha vencido."]);
  applySession(null);
});
