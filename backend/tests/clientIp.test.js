import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createClientIpResolver,
  parseTrustedProxies,
} from "../src/infrastructure/http/clientIp.js";

const headers = (values) => (name) => values[name];
const resolver = (trust) => createClientIpResolver(parseTrustedProxies(trust));

test("sin TRUST_PROXY se ignoran las cabeceras del cliente", () => {
  const resolve = resolver("");
  assert.equal(
    resolve("203.0.113.9", headers({ "X-Forwarded-For": "1.2.3.4", "X-Real-IP": "5.6.7.8" })),
    "203.0.113.9",
  );
  assert.equal(resolve("::ffff:198.51.100.7", headers({})), "198.51.100.7");
  assert.equal(resolve(undefined, headers({})), "unknown");
});

test("conexiones que no vienen del proxy confiable no pueden falsificar la IP", () => {
  const resolve = resolver("127.0.0.1");
  assert.equal(resolve("203.0.113.9", headers({ "X-Forwarded-For": "1.2.3.4" })), "203.0.113.9");
});

test("detrás del proxy confiable se usa la IP real de X-Forwarded-For", () => {
  const resolve = resolver("127.0.0.1, ::1");
  assert.equal(
    resolve("127.0.0.1", headers({ "X-Forwarded-For": "198.51.100.7" })),
    "198.51.100.7",
  );
  assert.equal(
    resolve("::ffff:127.0.0.1", headers({ "X-Forwarded-For": "198.51.100.7" })),
    "198.51.100.7",
  );
  // Un valor inyectado por el cliente queda a la izquierda y se ignora.
  assert.equal(
    resolve("::1", headers({ "X-Forwarded-For": "6.6.6.6, 198.51.100.7" })),
    "198.51.100.7",
  );
});

test("se saltan los proxies confiables encadenados y los rangos CIDR", () => {
  const resolve = resolver("127.0.0.1,10.0.0.0/8");
  assert.equal(
    resolve("127.0.0.1", headers({ "X-Forwarded-For": "6.6.6.6, 198.51.100.7, 10.1.2.3" })),
    "198.51.100.7",
  );
  assert.equal(resolve("10.9.9.9", headers({ "X-Forwarded-For": "10.1.2.3" })), "10.9.9.9");
});

test("X-Real-IP se usa solo sin X-Forwarded-For y entradas inválidas no se aceptan", () => {
  const resolve = resolver("127.0.0.1");
  assert.equal(resolve("127.0.0.1", headers({ "X-Real-IP": "198.51.100.7" })), "198.51.100.7");
  assert.equal(resolve("127.0.0.1", headers({ "X-Real-IP": "no-ip" })), "127.0.0.1");
  assert.equal(resolve("127.0.0.1", headers({ "X-Forwarded-For": "basura" })), "127.0.0.1");
  assert.equal(resolve("127.0.0.1", headers({})), "127.0.0.1");
});

test("TRUST_PROXY rechaza valores mal formados", () => {
  for (const value of ["proxy.local", "10.0.0.0/33", "10.0.0.0/x", "::1/129", "1.2.3.4/8/1"]) {
    assert.throws(() => parseTrustedProxies(value), /TRUST_PROXY/);
  }
  assert.equal(parseTrustedProxies(" ").size, 0);
});
