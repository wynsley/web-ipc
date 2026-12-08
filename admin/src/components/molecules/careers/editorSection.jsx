import { FiPlus } from "react-icons/fi";
import { Button } from "../../atoms/button";
import { Title } from "../../atoms/titles";

// Bloque del editor de carreras: título, botón «Añadir» opcional y contenido.
export function EditorSection({
  title,
  addLabel,
  onAdd,
  addDisabled = false,
  children,
}) {
  return (
    <section className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-soft/40 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Title level="h4" text={title} />
        {onAdd && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={addDisabled}
            onClick={onAdd}
          >
            <FiPlus aria-hidden="true" />
            {addLabel}
          </Button>
        )}
      </div>
      {children}
    </section>
  );
}
