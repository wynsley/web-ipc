import { useEffect, useRef } from "react";
import { HiDocumentText, HiXMark } from "react-icons/hi2";

// Aviso cuando el documento aún no tiene un PDF publicado desde el panel.
function PdfUnavailableModal({ title, message, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    function handleKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-1000 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdf-unavailable-title"
        aria-describedby="pdf-unavailable-message"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 bg-[#38383D] px-5 py-3 text-white">
          <h2
            id="pdf-unavailable-title"
            className="truncate font-hani text-base font-bold sm:text-lg"
          >
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar aviso"
            title="Cerrar"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 transition-colors duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <HiXMark className="size-5" />
          </button>
        </div>
        <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-blue-deep/10 text-blue-deep">
            <HiDocumentText className="size-7" aria-hidden="true" />
          </span>
          <p
            id="pdf-unavailable-message"
            className="font-poppins text-sm leading-relaxed text-neutral-black sm:text-base"
          >
            {message}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 cursor-pointer rounded-tl-xl rounded-br-xl bg-blue-dark px-6 py-2.5 font-poppins text-sm font-semibold text-white transition-colors hover:bg-orange focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-dark"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}

export { PdfUnavailableModal };
