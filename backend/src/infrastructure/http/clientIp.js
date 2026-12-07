import { BlockList, isIP } from "node:net";

const normalize = (value) => {
  const address = String(value ?? "")
    .trim()
    .replace(/^\[|\]$/g, "");
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address);
  return mapped ? mapped[1] : address;
};
const family = (address) => (isIP(address) === 6 ? "ipv6" : "ipv4");

// Lista de proxies confiables: IP exactas o rangos CIDR separados por comas.
export function parseTrustedProxies(value) {
  const entries = String(value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  const list = new BlockList();
  for (const entry of entries) {
    const [rawAddress, rawPrefix, extra] = entry.split("/");
    const address = normalize(rawAddress);
    const version = isIP(address);
    const prefix = rawPrefix === undefined ? undefined : Number(rawPrefix);
    if (
      !version ||
      extra !== undefined ||
      (prefix !== undefined && (!/^\d+$/.test(rawPrefix) || prefix > (version === 4 ? 32 : 128)))
    ) {
      throw new Error(`TRUST_PROXY contiene un valor inválido: ${entry}`);
    }
    if (prefix === undefined) list.addAddress(address, family(address));
    else list.addSubnet(address, prefix, family(address));
  }
  return { list, size: entries.length };
}

// Solo se leen X-Forwarded-For / X-Real-IP si la conexión llega desde un proxy confiable.
export function createClientIpResolver(trusted) {
  const isTrusted = (address) =>
    trusted.size > 0 && isIP(address) > 0 && trusted.list.check(address, family(address));
  return (remoteAddress, header) => {
    const remote = normalize(remoteAddress);
    if (!isIP(remote)) return "unknown";
    if (!isTrusted(remote)) return remote;
    const forwardedFor = header("X-Forwarded-For");
    if (forwardedFor) {
      // Se recorre de derecha a izquierda: las entradas finales las añadieron proxies confiables.
      const forwarded = forwardedFor.split(",").map(normalize);
      for (let index = forwarded.length - 1; index >= 0; index--) {
        const address = forwarded[index];
        if (!isIP(address)) break;
        if (!isTrusted(address)) return address;
      }
      return remote;
    }
    const realIp = normalize(header("X-Real-IP"));
    return isIP(realIp) ? realIp : remote;
  };
}
