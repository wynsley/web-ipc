import { createAdminClient } from "./adminClient";

const request = createAdminClient("admin/content");

export function listContentBlocks(section = "all") {
  const query =
    section && section !== "all"
      ? `?section=${encodeURIComponent(section)}`
      : "";
  return request(query);
}

export function getContentBlock(key) {
  return request(`/${encodeURIComponent(key)}`);
}

export function saveContentDraft(key, version, data) {
  return request(`/${encodeURIComponent(key)}`, "PATCH", { version, data });
}

export function publishContentBlock(key, version, data, summary) {
  return request(`/${encodeURIComponent(key)}/publish`, "POST", {
    version,
    ...(data !== undefined && { data }),
    ...(summary ? { summary } : {}),
  });
}

export function discardContentDraft(key, version) {
  return request(`/${encodeURIComponent(key)}/discard-draft`, "POST", {
    version,
  });
}

export function listContentRevisions(key, page = 1) {
  return request(
    `/${encodeURIComponent(key)}/revisions?page=${encodeURIComponent(page)}`,
  );
}

export function restoreContentRevision(key, revisionNumber, version, summary) {
  return request(
    `/${encodeURIComponent(key)}/revisions/${encodeURIComponent(revisionNumber)}/restore`,
    "POST",
    {
      version,
      ...(summary ? { summary } : {}),
    },
  );
}
