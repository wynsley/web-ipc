import { FiArrowDown, FiArrowUp, FiTrash2 } from "react-icons/fi";
import { IconButton } from "../../../atoms/iconButton";
import { Title } from "../../../atoms/titles";

// Encabezado de una tarjeta repetible: nombre y acciones de orden y borrado.
export function EditableItemHeader({
  title,
  index,
  total,
  min = 1,
  disabled,
  onMove,
  onRemove,
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <Title level="h5" text={title} className="min-w-0 truncate" />
      <div className="flex shrink-0 items-center gap-1">
        <IconButton
          label={`Subir ${title}`}
          variant="soft"
          disabled={disabled || index === 0}
          onClick={() => onMove(index, index - 1)}
        >
          <FiArrowUp aria-hidden="true" />
        </IconButton>
        <IconButton
          label={`Bajar ${title}`}
          variant="soft"
          disabled={disabled || index === total - 1}
          onClick={() => onMove(index, index + 1)}
        >
          <FiArrowDown aria-hidden="true" />
        </IconButton>
        <IconButton
          label={`Quitar ${title}`}
          variant="danger"
          disabled={disabled || total <= min}
          onClick={() => onRemove(index)}
        >
          <FiTrash2 aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  );
}
