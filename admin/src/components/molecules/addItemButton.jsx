import { FiPlus } from "react-icons/fi";
import { Button } from "../atoms/button";

// Botón «Añadir» con el conteo actual frente al máximo («7 de 14»). Con
// «reveal» (useListReveal) lleva la vista al elemento nuevo y lo resalta.
export function AddItemButton({ label, count, max, disabled, onAdd, reveal }) {
  const full = count >= max;
  return (
    <div className="flex items-center gap-2.5">
      <span
        aria-live="polite"
        className={`font-poppins text-xs tabular-nums ${full ? "text-orange" : "text-muted"}`}
      >
        {full ? `Máximo: ${max} de ${max}` : `${count} de ${max}`}
      </span>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={disabled || full}
        onClick={() => (reveal ? reveal.run(onAdd) : onAdd())}
      >
        <FiPlus aria-hidden="true" />
        {label}
      </Button>
    </div>
  );
}
