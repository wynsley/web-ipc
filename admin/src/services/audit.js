import { createAdminClient, downloadAdminFile } from "./adminClient";

const request = createAdminClient("admin/audit");

function buildQuery(params = {}, { includePage = true } = {}) {
  const search = new URLSearchParams();
  if (includePage && params.page) search.set("page", String(params.page));
  if (params.category && params.category !== "all")
    search.set("category", params.category);
  if (params.actor && params.actor !== "all") search.set("actor", params.actor);
  if (params.from) search.set("from", params.from);
  if (params.to) search.set("to", params.to);
  if (params.q?.trim()) search.set("q", params.q.trim());
  const query = search.toString();
  return query ? "?" + query : "";
}

export const listAuditLogs = (params) => request(buildQuery(params));

export const listAuditActors = () => request("/actors");

export const exportAuditCsv = (params) =>
  downloadAdminFile(
    "admin/audit/export" + buildQuery(params, { includePage: false }),
    "auditoria-ipc.csv",
    "No se pudo descargar el archivo CSV de auditoría. Inténtalo de nuevo.",
  );
