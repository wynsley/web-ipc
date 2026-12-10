export const ACCESS_SECONDS = 10 * 60;
export const SESSION_IDLE_MS = 30 * 60_000;
// lastSeenAt se escribe como mucho una vez por minuto por sesión.
export const SESSION_TOUCH_MS = 60_000;
export const SESSION_MAX_MS = 8 * 60 * 60_000;
export const JWT_ISSUER = "ipc-backend";
export const JWT_AUDIENCE = "ipc-admin";
