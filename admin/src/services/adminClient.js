import { authenticated } from "./postAuthenticatedAuth";
import { sendApiRequest } from "./authRequest";

export function createAdminClient(prefix) {
  return function request(path, method = "GET", data, status = 200) {
    return authenticated((session) =>
      sendApiRequest(
        prefix + path,
        {
          method,
          headers: {
            Authorization: "Bearer " + session.accessToken,
            "X-IPC-Client": "admin",
            ...(data !== undefined && {
              "Content-Type": "application/json",
              "X-CSRF-Token": session.csrfToken,
            }),
          },
          ...(data !== undefined && { body: JSON.stringify(data) }),
        },
        status,
      ),
    );
  };
}

function extractFilename(disposition, fallback) {
  const match = disposition?.match(/filename="([^"]+)"/i);
  return match?.[1] || fallback;
}

export function downloadAdminFile(
  path,
  fallbackFilename,
  unavailableMessage = "No se pudo descargar el archivo. Inténtalo de nuevo.",
) {
  return authenticated(async (session) => {
    let response;
    try {
      response = await fetch("/api/v1/" + path, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + session.accessToken,
          "X-IPC-Client": "admin",
        },
        credentials: "same-origin",
      });
    } catch {
      throw new Error(unavailableMessage);
    }
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const error = new Error(body?.error?.message || unavailableMessage);
      error.status = response.status;
      error.code = body?.error?.code;
      throw error;
    }
    return {
      blob: await response.blob(),
      filename: extractFilename(
        response.headers.get("Content-Disposition"),
        fallbackFilename,
      ),
    };
  });
}
