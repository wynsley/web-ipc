import { ensureItemKeys } from "../helpers/itemKeys";
import { useCallback, useEffect, useState } from "react";
import { useDraftGuard } from "../context/unsavedChangesContext";
import { cleanCareerDraft } from "../helpers/careerDraft";
import {
  areContentValuesEqual,
  cloneContentData,
} from "../helpers/contentMeta";
import {
  discardCareerDraft,
  getCareer,
  listCareers,
  publishCareer,
  saveCareerDraft,
} from "../services/careers";

export function useCareersManager() {
  const [catalog, setCatalog] = useState(null);
  const [activeCareer, setActiveCareer] = useState(null);
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const dirty = Boolean(
    activeCareer &&
      draft &&
      !areContentValuesEqual(draft, activeCareer.draftData),
  );
  const confirmExit = useDraftGuard(dirty, busy);

  useEffect(() => {
    let cancelled = false;
    listCareers()
      .then((result) => {
        if (cancelled) return;
        setCatalog(result);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "No se pudo cargar el catálogo de carreras.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const applyServerCareer = useCallback((career) => {
    setActiveCareer(career);
    setDraft(cloneContentData(career.draftData));
    setFieldErrors({});
    setCatalog((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((item) =>
              item.slug === career.slug ? career : item,
            ),
          }
        : prev,
    );
  }, []);

  const openCareer = useCallback(
    async (slug) => {
      if (dirty && !(await confirmExit())) return;
      setBusy(true);
      setError("");
      setNotice("");
      setFieldErrors({});
      try {
        const career = await getCareer(slug);
        setActiveCareer(career);
        setDraft(cloneContentData(career.draftData));
      } catch (err) {
        setError(err.message || "No se pudo abrir la carrera.");
      } finally {
        setBusy(false);
      }
    },
    [dirty, confirmExit],
  );

  const closeCareer = useCallback(async () => {
    if (dirty && !(await confirmExit())) return;
    setActiveCareer(null);
    setDraft(null);
    setFieldErrors({});
    setError("");
    setReloadTick((value) => value + 1);
  }, [dirty, confirmExit]);

  const updateDraft = useCallback((updater) => {
    setFieldErrors({});
    setDraft((current) =>
      ensureItemKeys(typeof updater === "function" ? updater(current) : updater),
    );
  }, []);

  const runMutation = useCallback(
    async (fn, successMessage) => {
      setBusy(true);
      setError("");
      setNotice("");
      setFieldErrors({});
      try {
        const updated = await fn();
        applyServerCareer(updated);
        setNotice(successMessage);
      } catch (err) {
        setError(err.message || "No se pudieron guardar los cambios.");
        setFieldErrors(err.fields || {});
      } finally {
        setBusy(false);
      }
    },
    [applyServerCareer],
  );

  return {
    catalog,
    activeCareer,
    draft,
    dirty,
    loading,
    busy,
    error,
    fieldErrors,
    notice,
    openCareer,
    closeCareer,
    updateDraft,
    saveDraft: () =>
      activeCareer &&
      draft &&
      runMutation(
        () => saveCareerDraft(
            activeCareer.slug,
            activeCareer.version,
            cleanCareerDraft(draft),
          ),
        "Borrador de carrera guardado.",
      ),
    publish: () =>
      activeCareer &&
      draft &&
      runMutation(
        () => publishCareer(
            activeCareer.slug,
            activeCareer.version,
            cleanCareerDraft(draft),
          ),
        "Información de la carrera publicada en el sitio web.",
      ),
    discardDraft: () =>
      activeCareer &&
      runMutation(
        () => discardCareerDraft(activeCareer.slug, activeCareer.version),
        "Se descartó el borrador pendiente.",
      ),
    resetLocal: () => {
      if (!activeCareer) return;
      setDraft(cloneContentData(activeCareer.draftData));
      setFieldErrors({});
      setError("");
    },
    loadDefaults: () => {
      if (!activeCareer) return;
      setDraft(cloneContentData(activeCareer.defaultData));
      setFieldErrors({});
      setNotice(
        "Se cargaron los textos base en el editor. Guarda borrador o publica para aplicarlos.",
      );
    },
    reload: () => {
      if (activeCareer) openCareer(activeCareer.slug);
      else setReloadTick((value) => value + 1);
    },
  };
}
