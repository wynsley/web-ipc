import { createAdminClient } from "./adminClient";
import { authenticated } from "./postAuthenticatedAuth";
import { sendApiRequest } from "./authRequest";
import { PREVIEW_ERROR, readPdfResponse } from "../helpers/documentPreview";

const request = createAdminClient("admin/documents");

export function listDocuments(category = "all") {
  const query =
    category && category !== "all"
      ? `?category=${encodeURIComponent(category)}`
      : "";
  return request(query);
}

export function uploadDocumentPdf(slotKey, file) {
  return authenticated((session) => {
    const body = new FormData();
    body.append("file", file);
    return sendApiRequest(
      `admin/documents/${encodeURIComponent(slotKey)}/upload`,
      {
        method: "POST",
        body,
        headers: {
          Authorization: "Bearer " + session.accessToken,
          "X-IPC-Client": "admin",
          "X-CSRF-Token": session.csrfToken,
        },
      },
      200,
    );
  });
}

export function updateDocumentMetadata(slotKey, version, { title, description }) {
  return request(`/${encodeURIComponent(slotKey)}`, "PATCH", {
    version,
    title,
    description,
  });
}

export function publishDocument(slotKey, version) {
  return request(`/${encodeURIComponent(slotKey)}/publish`, "POST", {
    version,
  });
}

export function unpublishDocument(slotKey, version) {
  return request(`/${encodeURIComponent(slotKey)}/unpublish`, "POST", {
    version,
  });
}

export function discardPendingDocument(slotKey, version) {
  return request(`/${encodeURIComponent(slotKey)}/pending`, "DELETE", {
    version,
  });
}

export function deleteDocumentDraft(slotKey, version) {
  return request(
    `/${encodeURIComponent(slotKey)}`,
    "DELETE",
    { version },
    204,
  );
}

export function fetchDocumentBlob(fileUrl) {
  return authenticated(async (session) => {
    let response;
    try {
      response = await fetch(fileUrl, {
        method: "GET",
        headers: { Authorization: "Bearer " + session.accessToken },
        credentials: "same-origin",
      });
    } catch {
      throw new Error(PREVIEW_ERROR);
    }
    return readPdfResponse(response);
  });
}
