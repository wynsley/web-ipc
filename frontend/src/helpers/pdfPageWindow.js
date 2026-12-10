// Páginas que se dibujan alrededor de la actual en el visor de PDF; el resto son
// marcadores del mismo alto. Así un plan de estudios largo no crea decenas de
// <canvas> a la vez en un teléfono.
export const PAGE_WINDOW_BEFORE = 1;
export const PAGE_WINDOW_AFTER = 2;

export function isPageInWindow(pageNumber, currentPage) {
  return (
    pageNumber >= currentPage - PAGE_WINDOW_BEFORE &&
    pageNumber <= currentPage + PAGE_WINDOW_AFTER
  );
}
