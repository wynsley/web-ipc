import { lazy, Suspense, useState, useCallback } from "react";
import { PdfViewerContext } from "./pdfViewersContext";
import { PdfUnavailableModal } from "../../components/organisms/shared/pdfUnavailableModal";

const PdfViewerModal = lazy(() =>
  import("../../components/organisms/shared/pdfViewerModal").then((module) => ({
    default: module.PdfViewerModal,
  })),
);

/**
 * Provider global. Se coloca UNA sola vez en el árbol (main.jsx)
 * y desde cualquier componente hijo se abre el modal con
 * el hook usePdfViewer(), sin importar en qué parte de la página esté.
 */
function PdfViewerProvider({ children }) {
  const [state, setState] = useState({
    isOpen: false,
    pdfUrl: null,
    title: "",
    message: "",
  });

  // Sin URL (PDF aún no publicado) se muestra un aviso en lugar del visor.
  const openPdf = useCallback((pdfUrl, title = "Documento", message = "") => {
    const url = pdfUrl && pdfUrl !== "#" ? pdfUrl : null;
    setState({ isOpen: true, pdfUrl: url, title, message });
  }, []);

  const closePdf = useCallback(() => {
    setState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  return (
    <PdfViewerContext.Provider value={{ openPdf, closePdf }}>
      {children}
      {state.isOpen && !state.pdfUrl && (
        <PdfUnavailableModal
          title={state.title}
          message={state.message}
          onClose={closePdf}
        />
      )}
      {state.pdfUrl && (
        <Suspense fallback={null}>
          <PdfViewerModal
            isOpen={state.isOpen}
            pdfUrl={state.pdfUrl}
            title={state.title}
            onClose={closePdf}
          />
        </Suspense>
      )}
    </PdfViewerContext.Provider>
  );
}

export { PdfViewerProvider };