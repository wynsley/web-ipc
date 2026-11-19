import { createAdminClient, downloadAdminFile } from "./adminClient";

const request = createAdminClient("admin/inquiries");

function buildQuery(params = {}, { includePage = true } = {}) {
  const search = new URLSearchParams();
  if (includePage && params.page) search.set("page", String(params.page));
  if (params.status && params.status !== "all")
    search.set("status", params.status);
  if (params.career && params.career !== "all")
    search.set("career", params.career);
  if (params.shift && params.shift !== "all") search.set("shift", params.shift);
  if (params.assigned && params.assigned !== "all")
    search.set("assigned", params.assigned);
  if (params.q?.trim()) search.set("q", params.q.trim());
  const query = search.toString();
  return query ? "?" + query : "";
}

export const listInquiries = (params) => request(buildQuery(params));

export const getInquiry = (id) => request("/" + id);

export const listInquiryAssignees = () => request("/assignees");

export const claimInquiry = (inquiry) =>
  request("/" + inquiry.id + "/claim", "POST", { version: inquiry.version });

export const assignInquiry = (inquiry, assigneeId) =>
  request("/" + inquiry.id + "/assign", "PATCH", {
    version: inquiry.version,
    assigneeId,
  });

export const updateInquiryStatus = (inquiry, status) =>
  request("/" + inquiry.id + "/status", "PATCH", {
    version: inquiry.version,
    status,
  });

export const addInquiryNote = (id, body) =>
  request("/" + id + "/notes", "POST", { body }, 201);

export const exportInquiriesCsv = (params) =>
  downloadAdminFile(
    "admin/inquiries/export" + buildQuery(params, { includePage: false }),
    "consultas-ipc.csv",
    "No se pudo descargar el archivo CSV. Inténtalo de nuevo.",
  );
