// Ninguna llamada de acceso (auth/*) puede quedar colgada: refresh corre dentro del
// lock compartido entre pestañas y bloquearía a todas. Las subidas de archivos no
// llevan este límite para no cortar conexiones lentas.
export const AUTH_REQUEST_TIMEOUT_MS = 30_000;

const unavailable =
  "No se pudo contactar con el servicio de acceso. Inténtalo de nuevo.";

export async function sendApiRequest(path, options, status) {
  let response;
  try {
    response = await fetch("/api/v1/" + path, {
      ...options,
      credentials: "same-origin",
      signal:
        options.signal ??
        (path.startsWith("auth/")
          ? AbortSignal.timeout(AUTH_REQUEST_TIMEOUT_MS)
          : undefined),
    });
  } catch {
    throw new Error(unavailable);
  }
  const body =
    status === 204 && response.status === 204
      ? null
      : await response.json().catch(() => null);
  if (response.status !== status) {
    const fieldMessage =
      body?.error?.fields &&
      Object.values(body.error.fields).flat().find(Boolean);
    const error = new Error(
      fieldMessage || body?.error?.message || unavailable,
    );
    error.status = response.status;
    error.code = body?.error?.code;
    error.fields = body?.error?.fields;
    error.details = body?.error?.details;
    throw error;
  }
  return body?.data;
}

export function getAuth(path, status, accessToken) {
  return sendApiRequest(
    "auth/" + path,
    {
      method: "GET",
      headers: {
        "X-IPC-Client": "admin",
        ...(accessToken && { Authorization: "Bearer " + accessToken }),
      },
    },
    status,
  );
}

export function postAuth(path, input, status, csrfToken, accessToken) {
  const headers = {
    "Content-Type": "application/json",
    "X-IPC-Client": "admin",
  };
  if (csrfToken) headers["X-CSRF-Token"] = csrfToken;
  if (accessToken) headers.Authorization = "Bearer " + accessToken;
  return sendApiRequest(
    "auth/" + path,
    { method: "POST", headers, body: JSON.stringify(input) },
    status,
  );
}
