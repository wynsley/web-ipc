import { Field } from "../field";
import { PasswordField } from "../passwordField";

// Contraseña actual + código TOTP nuevo que el backend exige en operaciones sensibles.
export function ReauthFields({ disabled }) {
  return (
    <>
      <PasswordField
        label="Tu contraseña actual"
        name="password"
        autoComplete="current-password"
        maxLength={128}
        required
        disabled={disabled}
      />
      <Field
        label="Código nuevo de tu autenticador"
        name="code"
        inputMode="numeric"
        pattern="[0-9]{6}"
        maxLength={6}
        autoComplete="one-time-code"
        required
        disabled={disabled}
      />
    </>
  );
}

