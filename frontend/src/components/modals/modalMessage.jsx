import { useEffect } from "react";
import { useDialogFocus } from "../../hooks/modal/useDialogFocus";
import { ContactForm } from "../molecules/shared/contactForm";

function ModalMessage({ toggleModal }) {
  const dialogRef = useDialogFocus();

  // Bloquea el scroll de la página y cierra con Escape.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") toggleModal();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [toggleModal]);

  return (
    <div
      className="fixed inset-0 z-1000 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) toggleModal();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Formulario de contacto"
        className="relative max-h-[90svh] w-full max-w-xl overflow-y-auto bg-blue-deep p-5"
      >
        <ContactForm showSteps onCancel={toggleModal} />
      </div>
    </div>
  );
}

export { ModalMessage };
