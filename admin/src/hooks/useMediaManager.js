import { useCallback, useEffect, useState } from "react";
import {
  deleteImage,
  listImages,
  replaceImage,
  uploadImage,
} from "../services/images";

export function useMediaManager() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    listImages(page)
      .then((result) => {
        if (cancelled) return;
        // Si se borró la última imagen de la página, retrocede una.
        if (!result.items.length && page > 1) {
          setPage(page - 1);
          return;
        }
        setData(result);
        setError("");
      })
      .catch((err) => {
        if (!cancelled)
          setError(err.message || "No se pudo cargar la biblioteca de imágenes.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, reloadTick]);

  const reload = useCallback(() => {
    setLoading(true);
    setReloadTick((value) => value + 1);
  }, []);

  const changePage = useCallback((next) => {
    setLoading(true);
    setNotice("");
    setPage(next);
  }, []);

  const run = useCallback(
    async (id, action, success) => {
      setBusyId(id);
      setError("");
      setNotice("");
      try {
        await action();
        setNotice(success);
        reload();
        return true;
      } catch (err) {
        setError(err.message || "No se pudo completar la acción.");
        if (err.code === "IMAGE_IN_USE" || err.status === 404) reload();
        return false;
      } finally {
        setBusyId("");
      }
    },
    [reload],
  );

  const upload = useCallback(
    async (file) => {
      const done = await run(
        "upload",
        () => uploadImage(file),
        "Imagen subida. Ya puedes elegirla desde la Biblioteca en cualquier área.",
      );
      if (done && page !== 1) changePage(1);
      return done;
    },
    [run, page, changePage],
  );

  const replace = useCallback(
    (item, file) =>
      run(
        item.id,
        () => replaceImage(item.id, file),
        item.usageCount > 0
          ? "Imagen reemplazada. Ya se muestra la nueva en todos los lugares donde se usaba."
          : "Imagen reemplazada.",
      ),
    [run],
  );

  const remove = useCallback(
    (item) => run(item.id, () => deleteImage(item.id), "Imagen eliminada del servidor."),
    [run],
  );

  return {
    page,
    data,
    loading,
    busyId,
    error,
    notice,
    reload,
    changePage,
    upload,
    replace,
    remove,
    setError,
  };
}
