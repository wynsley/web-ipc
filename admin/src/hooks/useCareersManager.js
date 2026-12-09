import { ensureItemKeys } from "../helpers/itemKeys";
import { useCallback, useEffect, useState } from "react";
import { useDraftGuard } from "../context/unsavedChangesContext";
import { segmentFromTab, tabFromSegment, useSubRoute } from "./useSubRoute";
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
  const [conflict, setConflict] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  // La URL manda: /carreras/<carrera>/<pestaña>.
  const { segments, go, pathFor } = useSubRoute("/carreras");
  const [urlSlug = null, tabSegment = ""] = segments;
  const tab = tabFromSegment(tabSegment) === "preview" ? "preview" : "edit";
  const isOpen = Boolean(urlSlug && activeCareer?.slug === urlSlug);
  const [previousSlug, setPreviousSlug] = useState(urlSlug);
  if (previousSlug !== urlSlug) {
    setPreviousSlug(urlSlug);
    if (!urlSlug) {
      setActiveCareer(null);
      setDraft(null);
      setNotice("");
      setError("");
      setConflict(false);
      setFieldErrors({});
      setReloadTick((value) => value + 1);
    }
  }

  const dirty = Boolean(
    isOpen &&
      draft &&
      !areContentValuesEqual(draft, activeCareer.draftData),
  );
  useDraftGuard(dirty, busy, isOpen ? pathFor([urlSlug]) : null);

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

  useEffect(() => {
    if (!urlSlug || activeCareer?.slug === urlSlug) return;
    let cancelled = false;
    getCareer(urlSlug)
      .then((career) => {
        if (cancelled) return;
        setActiveCareer(career);
        setDraft(cloneContentData(career.draftData));
        setFieldErrors({});
        setNotice("");
        setError("");
        setConflict(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "No se pudo abrir la carrera.");
        go([], { replace: true });
      });
    return () => {
      cancelled = true;
    };
  }, [urlSlug, activeCareer?.slug, go]);

  const reloadCareer = useCallback(async () => {
    if (!activeCareer) return;
    setBusy(true);
    setError("");
    setConflict(false);
    try {
      applyServerCareer(await getCareer(activeCareer.slug));
    } catch (err) {
      setError(err.message || "No se pudo recargar la carrera.");
    } finally {
      setBusy(false);
    }
  }, [activeCareer, applyServerCareer]);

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
        setConflict(err.code === "CAREER_CONFLICT");
        setFieldErrors(err.fields || {});
      } finally {
        setBusy(false);
      }
    },
    [applyServerCareer],
  );

  return {
    catalog,
    activeCareer: isOpen ? activeCareer : null,
    careerLoading: Boolean(urlSlug && !isOpen),
    conflict,
    tab,
    setTab: (next) =>
      urlSlug && go([urlSlug, segmentFromTab(next)], { replace: true }),
    draft,
    dirty,
    loading,
    busy,
    error,
    fieldErrors,
    notice,
    openCareer: (slug) => go([slug]),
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
      if (isOpen) reloadCareer();
      else setReloadTick((value) => value + 1);
    },
  };
}
