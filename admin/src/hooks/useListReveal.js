import { useCallback, useState } from "react";

const HIGHLIGHT_MS = 1600;
const FIRST_FIELD =
  "input:not([type=file]):not([type=hidden]), textarea, select";

function revealLastItem(list) {
  const item = list?.lastElementChild;
  if (!item) return;
  const reduce = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  item.scrollIntoView({
    behavior: reduce ? "auto" : "smooth",
    block: "center",
  });
  (
    item.querySelector("[data-first-field]") ?? item.querySelector(FIRST_FIELD)
  )?.focus({
    preventScroll: true,
  });
  item.setAttribute("data-just-added", "");
  setTimeout(() => item.removeAttribute("data-just-added"), HIGHLIGHT_MS);
}

// Tras «Añadir», lleva la vista al elemento nuevo, lo resalta un momento y
// enfoca su primer campo. el primer valor va como ref del contenedor cuyos hijos son los elementos.
export function useListReveal() {
  // El nodo se guarda en estado (ref de callback) para usarlo solo en eventos.
  const [list, setList] = useState(null);
  // Ejecuta «add» (en el clic) y revela el elemento nuevo.
  const run = useCallback(
    (add) => {
      const before = list?.childElementCount ?? 0;
      add();
      // Dos fotogramas: React ya pintó el elemento nuevo.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (list && list.childElementCount > before) revealLastItem(list);
        }),
      );
    },
    [list],
  );
  return [setList, { run }];
}
