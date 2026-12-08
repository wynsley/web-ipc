import { useId } from "react";
import { Link } from "react-router-dom";

// Consentimiento expreso (Ley N.° 29733) antes de enviar datos personales.
function PrivacyConsent({ checked, onChange, error, onNavigate }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          name="privacyAccepted"
          checked={checked}
          onChange={onChange}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          // .contact-form da width: 100% a los input; la casilla conserva su tamaño.
          style={{ width: "1.25rem", minWidth: "1.25rem", height: "1.25rem" }}
          className="mt-0.5 shrink-0 cursor-pointer accent-orange"
        />
        <label
          htmlFor={id}
          className="cursor-pointer font-poppins text-sm leading-snug text-white/90"
        >
          Acepto la{" "}
          <Link
            to="/privacy"
            target="_blank"
            rel="noopener"
            onClick={onNavigate}
            className="font-semibold text-orange underline underline-offset-2 hover:text-white"
          >
            Política de Privacidad
          </Link>{" "}
          y autorizo al instituto a usar mis datos para responder esta
          consulta.
        </label>
      </div>
      {error && (
        <span id={`${id}-error`} className="text-sm text-red-400">
          {typeof error === "string" ? error : "Revisa este campo."}
        </span>
      )}
    </div>
  );
}

export { PrivacyConsent };
