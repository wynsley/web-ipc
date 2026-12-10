import { createContext, useContext, useEffect } from "react";

// Permite que el panel de un área añada a la ruta de navegación
// (Escritorio › Área › …) el elemento que tiene abierto.
export const AreaCrumbContext = createContext(() => {});

export function useAreaCrumb(label) {
  const setCrumb = useContext(AreaCrumbContext);
  useEffect(() => {
    setCrumb(label || null);
    return () => setCrumb(null);
  }, [label, setCrumb]);
}
