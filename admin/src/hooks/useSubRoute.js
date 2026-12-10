import { useCallback, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

// Pestañas de un elemento abierto, tal como aparecen en la URL.
const TAB_SEGMENTS = { edit: "", preview: "vista-previa", history: "historial" };

export function tabFromSegment(segment) {
  const match = Object.entries(TAB_SEGMENTS).find(
    ([, value]) => value && value === segment,
  );
  return match ? match[0] : "edit";
}

export function segmentFromTab(tab) {
  return TAB_SEGMENTS[tab] || "";
}

// Lee y cambia la parte de la URL que sigue a la ruta del área
// (por ejemplo /contenido/home.hero/historial).
export function useSubRoute(basePath) {
  const splat = useParams()["*"] || "";
  const navigate = useNavigate();
  const segments = useMemo(
    () => splat.split("/").filter(Boolean).map(decodeURIComponent),
    [splat],
  );
  const go = useCallback(
    (parts = [], options) =>
      navigate(
        [basePath, ...parts.filter(Boolean).map(encodeURIComponent)].join("/"),
        options,
      ),
    [navigate, basePath],
  );
  const pathFor = useCallback(
    (parts = []) => [basePath, ...parts.filter(Boolean).map(encodeURIComponent)].join("/"),
    [basePath],
  );
  return { segments, go, pathFor };
}
