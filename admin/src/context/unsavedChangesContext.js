import { createContext, useContext, useEffect } from "react";

export const UnsavedChangesContext = createContext(null);

export const useUnsavedChanges = () => useContext(UnsavedChangesContext);

// scope (opcional): ruta dentro de la cual se puede navegar sin perder el
// borrador, p. ej. las pestañas de un mismo bloque (/contenido/home.hero/…).
export function useDraftGuard(dirty, busy, scope = null) {
  const { setGuard, confirmExit } = useUnsavedChanges();
  useEffect(() => {
    setGuard({ dirty, busy, scope });
    return () => setGuard({ dirty: false, busy: false, scope: null });
  }, [dirty, busy, scope, setGuard]);
  return confirmExit;
}
