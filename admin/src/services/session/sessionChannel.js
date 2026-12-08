const channel =
  typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("ipc-admin-auth")
    : null;

// activityAt es la última interacción real de quien envía: una renovación automática
// no debe contar como actividad en las demás pestañas.
export function broadcastSession(session, activityAt) {
  channel?.postMessage({ type: "session", session, activityAt });
}

export function broadcastLogout(notice = "") {
  channel?.postMessage({ type: "logout", notice });
}

export function broadcastActivity(at) {
  channel?.postMessage({ type: "activity", at });
}

export function subscribeChannel(onMessage) {
  if (!channel) return () => {};
  const handler = ({ data }) => onMessage(data);
  channel.addEventListener("message", handler);
  return () => channel.removeEventListener("message", handler);
}
