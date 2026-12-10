import { useMemo } from "react";
import { useContentLive } from "../context/contentLiveContext";
import { diffList } from "../helpers/contentChanges";

// Estado de cada elemento de una lista del borrador frente a la web y
// acciones para restaurar un eliminado o deshacer una edición. Fuera de
// Contenido institucional (sin datos de la web) no marca nada.
export function useListChanges(key, list, onChange) {
  const live = useContentLive();
  const liveList = live?.[key];

  const diff = useMemo(
    () => (Array.isArray(liveList) ? diffList(liveList, list) : null),
    [liveList, list],
  );

  return useMemo(() => {
    const statusAt = (index) => diff?.statuses[index]?.status ?? "same";
    const removedAt = (index) =>
      diff ? diff.removed.filter((entry) => entry.insertAt === index) : [];

    const restore = (entry) =>
      onChange((current) => {
        const items = [...current[key]];
        items.splice(Math.min(entry.insertAt, items.length), 0, structuredClone(entry.item));
        return { ...current, [key]: items };
      });

    const revert = (index) => {
      const from = diff?.statuses[index]?.baseIndex;
      if (from === null || from === undefined) return;
      const original = structuredClone(liveList[from]);
      onChange((current) => ({
        ...current,
        [key]: current[key].map((item, i) => (i === index ? original : item)),
      }));
    };

    // Atributo para el borde de color (ver index.css).
    const itemProps = (index) => {
      const status = statusAt(index);
      return status === "same" ? {} : { "data-change": status };
    };

    return {
      active: Boolean(diff),
      statusAt,
      removedAt,
      removedAtEnd: () => removedAt(list.length),
      restore,
      revert,
      itemProps,
    };
  }, [diff, key, list.length, liveList, onChange]);
}
