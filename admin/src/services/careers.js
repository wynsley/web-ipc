import { createAdminClient } from "./adminClient";

const request = createAdminClient("admin/careers");

export function listCareers() {
  return request("");
}

export function getCareer(slug) {
  return request(`/${encodeURIComponent(slug)}`);
}

export function saveCareerDraft(slug, version, data) {
  return request(`/${encodeURIComponent(slug)}`, "PATCH", { version, data });
}

export function publishCareer(slug, version, data) {
  return request(`/${encodeURIComponent(slug)}/publish`, "POST", {
    version,
    ...(data !== undefined && { data }),
  });
}

export function discardCareerDraft(slug, version) {
  return request(`/${encodeURIComponent(slug)}/discard-draft`, "POST", {
    version,
  });
}
