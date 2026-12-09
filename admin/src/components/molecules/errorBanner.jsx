import { FiRefreshCw } from "react-icons/fi";
import { Button } from "../atoms/button";
import { StatusBanner } from "./statusBanner";

// Error de guardado. Solo cuando otra persona cambió lo mismo (conflicto de
// versión) se ofrece recargar, porque recargar descarta lo que no se guardó.
export function ErrorBanner({ error, conflict, onReload, busy, className = "" }) {
  if (!error) return null;
  return (
    <div role="alert" className={`space-y-3 rounded-lg ${className}`}>
      <StatusBanner role="presentation" variant="danger" text={error} />
      {conflict && onReload && (
        <div className="flex flex-wrap items-center gap-3 pl-1">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={onReload}
          >
            <FiRefreshCw aria-hidden="true" />
            Recargar la versión actual
          </Button>
          <span className="font-poppins text-xs text-muted">
            Se perderán los cambios que no hayas guardado.
          </span>
        </div>
      )}
    </div>
  );
}
