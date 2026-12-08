// Prueba de reautenticación (contraseña actual + TOTP nuevo) leída de un formulario.
export const readReauth = (fields) => ({
  password: fields.get("password"),
  code: fields.get("code"),
});

// Estado de una cuenta: el backend envía status; si falta, se deduce de isActive.
export function accountStatus(account) {
  if (["active", "pending", "deactivated"].includes(account?.status)) return account.status;
  return account?.isActive ? "active" : "pending";
}
