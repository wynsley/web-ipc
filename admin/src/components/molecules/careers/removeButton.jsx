import { FiTrash2 } from "react-icons/fi";
import { IconButton } from "../../atoms/iconButton";

export function RemoveButton({ label, disabled, onClick }) {
  return (
    <IconButton
      label={label}
      variant="danger"
      disabled={disabled}
      onClick={onClick}
      className="h-11 w-11"
    >
      <FiTrash2 aria-hidden="true" />
    </IconButton>
  );
}
