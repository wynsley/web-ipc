import assert from "node:assert/strict";
import test from "node:test";
import { accountStatus, readReauth } from "../src/helpers/accountActions.js";

test("accountStatus usa el estado del backend y distingue desactivadas de pendientes", () => {
  assert.equal(accountStatus({ isActive: true, status: "active" }), "active");
  assert.equal(accountStatus({ isActive: false, status: "deactivated" }), "deactivated");
  assert.equal(accountStatus({ isActive: false, status: "pending" }), "pending");
  assert.equal(accountStatus({ isActive: false }), "pending");
  assert.equal(accountStatus({ isActive: true, status: "otro" }), "active");
});

test("readReauth toma solo contraseña y código del formulario", () => {
  const fields = new FormData();
  fields.set("password", "clave");
  fields.set("code", "123456");
  fields.set("role", "events");
  assert.deepEqual(readReauth(fields), { password: "clave", code: "123456" });
});
