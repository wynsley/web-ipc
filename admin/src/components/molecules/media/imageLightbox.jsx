import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { FiX } from "react-icons/fi";
import { Image } from "@ipc/image";
import { IconButton } from "../../atoms/iconButton";
import { Paragraph } from "../../atoms/paragraph";

// Visor ampliado con el mismo fondo oscuro con desenfoque del sitio público.
export function ImageLightbox({ src, alt = "", caption = "", onClose }) {
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") onCloseRef.current();
      // Un solo control enfocable: el foco no sale del visor.
      if (event.key === "Tab") {
        event.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={caption || "Imagen ampliada"}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-9999 grid grid-rows-[auto_minmax(0,1fr)_auto] bg-black/75 p-3 backdrop-blur-md sm:p-6"
    >
      <div className="flex justify-end">
        <IconButton ref={closeRef} label="Cerrar visor" variant="light" onClick={onClose}>
          <FiX aria-hidden="true" className="text-lg" />
        </IconButton>
      </div>
      <div
        className="grid min-h-0 place-items-center"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <Image
          src={src}
          alt={alt}
          transparent
          loading="eager"
          className="max-h-full max-w-full rounded-lg"
          imageClassName="max-h-[calc(100dvh-8rem)] w-auto max-w-full object-contain"
        />
      </div>
      {caption && (
        <Paragraph
          variant="inherit"
          size="inherit"
          weight="inherit"
          align="center"
          className="pt-3 font-poppins text-sm text-white/85"
          text={caption}
        />
      )}
    </div>,
    document.body,
  );
}
