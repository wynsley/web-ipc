import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { finishTestLogin } from "../helpers/mfaLogin.js";

export async function accountCases(t, context) {
  await t.test("solo admin puede consultar cuentas activas y pendientes sin secretos", async () => {
    await context.fresh();
    const session = await context.login();
    const pending = await context.request(
      "/register",
      {
        name: "Cuenta pendiente",
        email: "listado@example.test",
        role: "events",
        ...(await context.proof(session)),
      },
      session,
      { "X-CSRF-Token": session.csrfToken },
    );
    assert.equal(pending.status, 201);
    assert.equal((await context.request("/accounts")).status, 401);
    const response = await context.request("/accounts", undefined, session);
    assert.equal(response.status, 200);
    const {
      data: { accounts },
    } = await response.json();
    assert.ok(accounts.some((account) => account.id === session.admin.id && account.isActive));
    assert.ok(
      accounts.some((account) => account.email === "listado@example.test" && !account.isActive),
    );
    for (const account of accounts)
      assert.deepEqual(Object.keys(account).sort(), [
        "email",
        "id",
        "isActive",
        "name",
        "role",
        "status",
      ]);
    assert.equal(
      accounts.find((account) => account.email === "listado@example.test").status,
      "pending",
    );
    for (const role of ["admissions", "events"]) {
      await context.db.admin.update({ where: { id: session.admin.id }, data: { role } });
      assert.equal((await context.request("/accounts", undefined, session)).status, 403);
    }
    await context.db.admin.update({ where: { id: session.admin.id }, data: { role: "admin" } });
  });

  await t.test(
    "desactivación revoca sesiones activas, protege al último admin en concurrencia y bloquea reemisión",
    async () => {
      await context.fresh();
      const adminSession = await context.login();
      const password = "ClaveSeguraDePrueba#2026";

      assert.equal(
        (await context.request("/accounts/deactivate", { id: adminSession.admin.id })).status,
        401,
      );
      assert.equal(
        (
          await context.request(
            "/accounts/deactivate",
            { id: adminSession.admin.id },
            adminSession,
            { "X-CSRF-Token": "invalido" },
          )
        ).status,
        403,
      );
      assert.equal(
        (await context.request("/accounts/deactivate", { id: randomUUID() }, adminSession)).status,
        422,
      );
      const wrongCode = await context.request(
        "/accounts/deactivate",
        { id: randomUUID(), password: context.password, code: "000000" },
        adminSession,
      );
      assert.equal(wrongCode.status, 403);
      assert.equal((await wrongCode.json()).error.code, "REAUTH_REQUIRED");
      assert.equal(
        (
          await context.request(
            "/accounts/deactivate",
            { id: randomUUID(), ...(await context.proof(adminSession)) },
            adminSession,
          )
        ).status,
        404,
      );

      const pendingAccount = await context.db.admin.findUnique({
        where: { email: "listado@example.test" },
      });
      const inactiveRes = await context.request(
        "/accounts/deactivate",
        { id: pendingAccount.id, ...(await context.proof(adminSession)) },
        adminSession,
      );
      assert.equal(inactiveRes.status, 409);
      assert.equal((await inactiveRes.json()).error.code, "ACCOUNT_INACTIVE");

      const lastAdminRes = await context.request(
        "/accounts/deactivate",
        { id: adminSession.admin.id, ...(await context.proof(adminSession)) },
        adminSession,
      );
      assert.equal(lastAdminRes.status, 409);
      assert.equal((await lastAdminRes.json()).error.code, "LAST_ADMIN_PROTECTED");

      const invitedEvents = (
        await (
          await context.request(
            "/register",
            {
              name: "Eventos Activo",
              email: "eventos.activo@example.test",
              role: "events",
              ...(await context.proof(adminSession)),
            },
            adminSession,
          )
        ).json()
      ).data;
      assert.equal(
        (
          await context.request("/activate", {
            token: invitedEvents.activationToken,
            password,
          })
        ).status,
        200,
      );
      const eventsSession = await context.read(
        await finishTestLogin(
          await context.request("/login", { email: "eventos.activo@example.test", password }),
          context.request,
          context.db,
          context.config,
          "eventos.activo@example.test",
        ),
      );

      assert.equal(
        (
          await context.request(
            "/accounts/deactivate",
            { id: adminSession.admin.id, ...(await context.proof(eventsSession, password)) },
            eventsSession,
          )
        ).status,
        403,
      );

      const deactivatedRes = await context.request(
        "/accounts/deactivate",
        { id: eventsSession.admin.id, ...(await context.proof(adminSession)) },
        adminSession,
      );
      assert.equal(deactivatedRes.status, 200);
      const {
        data: { admin: deactivatedAdmin },
      } = await deactivatedRes.json();
      assert.equal(deactivatedAdmin.id, eventsSession.admin.id);
      assert.equal(deactivatedAdmin.isActive, false);

      assert.equal((await context.request("/me", undefined, eventsSession)).status, 401);
      assert.equal((await context.request("/refresh", {}, eventsSession)).status, 401);

      const reissueDeactivated = await context.request(
        "/activation/reissue",
        { email: "eventos.activo@example.test" },
        adminSession,
      );
      assert.equal(reissueDeactivated.status, 409);
      assert.equal((await reissueDeactivated.json()).error.code, "ACCOUNT_DEACTIVATED");

      // Desde el panel no se crean administradores; el segundo admin simula datos previos.
      const adminRegister = await context.request(
        "/register",
        {
          name: "Segundo Admin",
          email: "admin2@example.test",
          role: "admin",
          ...(await context.proof(adminSession)),
        },
        adminSession,
      );
      assert.equal(adminRegister.status, 422);
      const invitedSecondAdmin = (
        await (
          await context.request(
            "/register",
            {
              name: "Segundo Admin",
              email: "admin2@example.test",
              role: "admissions",
              ...(await context.proof(adminSession)),
            },
            adminSession,
          )
        ).json()
      ).data;
      await context.db.admin.update({
        where: { id: invitedSecondAdmin.admin.id },
        data: { role: "admin" },
      });
      assert.equal(
        (
          await context.request("/activate", {
            token: invitedSecondAdmin.activationToken,
            password,
          })
        ).status,
        200,
      );

      // Cada administrador intenta desactivar al otro a la vez: solo uno puede ganar.
      const secondSession = await context.read(
        await finishTestLogin(
          await context.request("/login", { email: "admin2@example.test", password }),
          context.request,
          context.db,
          context.config,
          "admin2@example.test",
        ),
      );
      const firstProof = await context.proof(adminSession);
      const secondProof = await context.proof(secondSession, password);
      const [r1, r2] = await Promise.all([
        context.request(
          "/accounts/deactivate",
          { id: invitedSecondAdmin.admin.id, ...firstProof },
          adminSession,
        ),
        context.request(
          "/accounts/deactivate",
          { id: adminSession.admin.id, ...secondProof },
          secondSession,
        ),
      ]);
      // El perdedor recibe 409 (último admin) o 401 (su sesión ya fue revocada).
      const statuses = [r1.status, r2.status];
      assert.equal(statuses.filter((status) => status === 200).length, 1);
      assert.ok(statuses.every((status) => [200, 401, 409].includes(status)));
      assert.equal(await context.db.admin.count({ where: { role: "admin", isActive: true } }), 1);
      // Deja al administrador base activo para los casos siguientes.
      await context.db.admin.update({
        where: { id: adminSession.admin.id },
        data: { isActive: true },
      });

      const auditEntry = await context.db.auditLog.findFirst({
        where: { action: "admin.deactivate", targetId: eventsSession.admin.id },
      });
      assert.ok(auditEntry);
    },
  );

  await t.test(
    "cambio de rol y reactivación exigen reautenticación y revocan sesiones; la recuperación también",
    async () => {
      await context.fresh();
      const adminSession = await context.login();
      const password = "ClaveSeguraDePrueba#2026";
      const email = "rol.cambio@example.test";
      const signIn = async () =>
        context.read(
          await finishTestLogin(
            await context.request("/login", { email, password }),
            context.request,
            context.db,
            context.config,
            email,
          ),
        );

      const invited = (
        await (
          await context.request(
            "/register",
            { name: "Cambio Rol", email, role: "events", ...(await context.proof(adminSession)) },
            adminSession,
          )
        ).json()
      ).data;
      const targetId = invited.admin.id;
      assert.equal(
        (await context.request("/activate", { token: invited.activationToken, password })).status,
        200,
      );
      let staffSession = await signIn();

      // Sin reautenticación no se cambia el rol.
      assert.equal(
        (
          await context.request(
            "/accounts/role",
            { id: targetId, role: "admissions" },
            adminSession,
          )
        ).status,
        422,
      );
      const changed = await context.request(
        "/accounts/role",
        { id: targetId, role: "admissions", ...(await context.proof(adminSession)) },
        adminSession,
      );
      assert.equal(changed.status, 200);
      assert.equal((await changed.json()).data.admin.role, "admissions");
      assert.equal((await context.request("/me", undefined, staffSession)).status, 401);
      assert.ok(
        await context.db.auditLog.findFirst({
          where: { action: "admin.role_changed", targetId },
        }),
      );

      const same = await context.request(
        "/accounts/role",
        { id: targetId, role: "admissions", ...(await context.proof(adminSession)) },
        adminSession,
      );
      assert.equal((await same.json()).error.code, "ROLE_UNCHANGED");
      const promote = await context.request(
        "/accounts/role",
        { id: targetId, role: "admin", ...(await context.proof(adminSession)) },
        adminSession,
      );
      assert.equal(promote.status, 422);
      const otherAdmin = await context.db.admin.findFirst({
        where: { role: "admin", id: { not: adminSession.admin.id } },
      });
      if (otherAdmin) {
        const locked = await context.request(
          "/accounts/role",
          { id: otherAdmin.id, role: "events", ...(await context.proof(adminSession)) },
          adminSession,
        );
        assert.equal(locked.status, 409);
        assert.equal((await locked.json()).error.code, "ADMIN_ROLE_LOCKED");
      }
      const self = await context.request(
        "/accounts/role",
        { id: adminSession.admin.id, role: "events", ...(await context.proof(adminSession)) },
        adminSession,
      );
      assert.equal(self.status, 409);
      assert.equal((await self.json()).error.code, "INVALID_TARGET");

      // Emitir una recuperación cierra al instante las sesiones de la cuenta afectada.
      staffSession = await signIn();
      assert.equal((await context.request("/me", undefined, staffSession)).status, 200);
      assert.equal(
        (
          await context.request(
            "/recovery/issue",
            {
              email,
              resetMfa: false,
              identityVerified: true,
              ...(await context.proof(adminSession)),
            },
            adminSession,
          )
        ).status,
        200,
      );
      assert.equal((await context.request("/me", undefined, staffSession)).status, 401);

      // Reactivación: solo cuentas desactivadas, con código nuevo y autenticador reiniciado.
      const notDeactivated = await context.request(
        "/accounts/reactivate",
        { id: targetId, ...(await context.proof(adminSession)) },
        adminSession,
      );
      assert.equal(notDeactivated.status, 409);
      assert.equal((await notDeactivated.json()).error.code, "ACCOUNT_NOT_DEACTIVATED");
      assert.equal(
        (
          await context.request(
            "/accounts/deactivate",
            { id: targetId, ...(await context.proof(adminSession)) },
            adminSession,
          )
        ).status,
        200,
      );
      const listed = (await (await context.request("/accounts", undefined, adminSession)).json())
        .data.accounts;
      assert.equal(listed.find((account) => account.id === targetId).status, "deactivated");
      assert.equal(
        (await context.request("/accounts/reactivate", { id: targetId }, adminSession)).status,
        422,
      );
      const reactivated = await context.request(
        "/accounts/reactivate",
        { id: targetId, ...(await context.proof(adminSession)) },
        adminSession,
      );
      assert.equal(reactivated.status, 200);
      const reactivation = (await reactivated.json()).data;
      assert.equal(reactivation.admin.isActive, false);
      assert.match(reactivation.activationToken, /^[A-Za-z0-9_-]{43}$/);
      const stored = await context.db.admin.findUnique({ where: { id: targetId } });
      assert.equal(stored.mfaSecret, null);
      assert.equal(await context.db.recoveryCode.count({ where: { adminId: targetId } }), 0);
      assert.equal(
        (await context.request("/activate", { token: reactivation.activationToken, password }))
          .status,
        200,
      );
      staffSession = await signIn();
      assert.equal(staffSession.admin.role, "admissions");
      assert.ok(
        await context.db.auditLog.findFirst({
          where: { action: "admin.reactivation_issued", targetId },
        }),
      );
    },
  );
}
