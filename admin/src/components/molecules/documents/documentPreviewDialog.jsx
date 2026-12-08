import { useEffect, useRef } from "react";
import { FiExternalLink, FiX } from "react-icons/fi";
import { IconButton } from "../../atoms/iconButton";
import { Title } from "../../atoms/titles";

// Vista previa dentro del panel: no depende de window.open, que los navegadores
// bloquean si se llama después de esperar la descarga.
export function DocumentPreviewDialog({ preview, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (preview && !dialog.open) dialog.showModal();
    if (!preview && dialog.open) dialog.close();
  }, [preview]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={preview ? `Vista previa de ${preview.title}` : "Vista previa del PDF"}
      onClose={onClose}
      className="m-auto h-[90vh] w-[min(64rem,94vw)] max-w-none rounded-xl border border-line bg-card p-0 text-ink backdrop:bg-black/70"
    >
      {preview && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
            <Title level="h4" text={preview.title} className="truncate" />
            <div className="flex shrink-0 items-center gap-1">
              <a
                href={preview.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-semibold text-blue-light hover:text-white hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <FiExternalLink aria-hidden="true" />
                Abrir en pestaña
              </a>
              <IconButton label="Cerrar vista previa" onClick={onClose}>
                <FiX aria-hidden="true" />
              </IconButton>
            </div>
          </div>
          <iframe
            src={preview.url}
            title={`PDF: ${preview.title}`}
            className="min-h-0 w-full flex-1 border-0 bg-white"
          />
        </div>
      )}
    </dialog>
  );
}
