import { ensureItemKeys } from "../helpers/itemKeys";
import { useCallback, useEffect, useState } from "react";
import { useDraftGuard } from "../context/unsavedChangesContext";
import { segmentFromTab, tabFromSegment, useSubRoute } from "./useSubRoute";
import {
  areContentValuesEqual,
  cloneContentData,
} from "../helpers/contentMeta";
import { formatLimaTime } from "../helpers/eventDates";
import {
  discardContentDraft,
  getContentBlock,
  listContentBlocks,
  listContentRevisions,
  publishContentBlock,
  restoreContentRevision,
  saveContentDraft,
} from "../services/content";

export function useContentManager() {
  const [section, setSection] = useState("all");
  const [catalog, setCatalog] = useState(null);
  const [selectedKey, setSelectedKey] = useState(null);
  const [activeBlock, setActiveBlock] = useState(null);
  const [draft, setDraft] = useState(null);
  const [summary, setSummary] = useState("");
  const [revisions, setRevisions] = useState(null);
  const [revisionsPage, setRevisionsPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [conflict, setConflict] = useState(false);

  // La URL manda: /contenido/<bloque>/<pestaña>.
  const { segments, go, pathFor } = useSubRoute("/contenido");
  const [urlKey = null, tabSegment = ""] = segments;
  const workspaceTab = tabFromSegment(tabSegment);
  const isOpen = Boolean(urlKey && urlKey === selectedKey && activeBlock);
  const [catalogTick, setCatalogTick] = useState(0);
  const [previousKey, setPreviousKey] = useState(urlKey);
  if (previousKey !== urlKey) {
    // Al volver a la lista se limpian los avisos del bloque y se refrescan
    // los contadores del catálogo.
    setPreviousKey(urlKey);
    if (!urlKey) {
      // Lo que no se guardó se descarta: al volver, el bloque se abre limpio.
      setSelectedKey(null);
      setActiveBlock(null);
      setDraft(null);
      setRevisions(null);
      setNotice("");
      setError("");
      setConflict(false);
      setFieldErrors({});
      setSummary("");
      setCatalogTick((value) => value + 1);
    }
  }

  const dirty = Boolean(
    isOpen &&
    draft &&
    !areContentValuesEqual(draft, activeBlock.draftData),
  );
  // Cambiar de pestaña dentro del mismo bloque no pide confirmación.
  useDraftGuard(dirty, busy, isOpen ? pathFor([urlKey]) : null);

  const loadCatalog = useCallback(async (targetSection) => {
    setLoading(true);
    setError("");
    try {
      const data = await listContentBlocks(targetSection);
      setCatalog(data);
    } catch (err) {
      setError(err.message || "No se pudo cargar el contenido institucional.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    listContentBlocks(section)
      .then((data) => {
        if (cancelled) return;
        setCatalog(data);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err.message || "No se pudo cargar el contenido institucional.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [section, catalogTick]);

  const loadRevisions = useCallback(async (key, page = 1) => {
    try {
      const data = await listContentRevisions(key, page);
      setRevisions(data);
      setRevisionsPage(page);
    } catch (err) {
      setError(err.message || "No se pudo cargar el historial de revisiones.");
    }
  }, []);

  useEffect(() => {
    if (!urlKey || urlKey === selectedKey) return;
    let cancelled = false;
    getContentBlock(urlKey)
      .then((block) => {
        if (cancelled) return;
        setSelectedKey(urlKey);
        setActiveBlock(block);
        setDraft(cloneContentData(block.draftData));
        setRevisions(null);
        setRevisionsPage(1);
        setFieldErrors({});
        setNotice("");
        setSummary("");
        setError("");
        setConflict(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "No se pudo abrir el bloque seleccionado.");
        go([], { replace: true });
      });
    return () => {
      cancelled = true;
    };
  }, [urlKey, selectedKey, go]);

  useEffect(() => {
    if (!isOpen || workspaceTab !== "history" || revisions) return;
    let cancelled = false;
    listContentRevisions(selectedKey, 1)
      .then((data) => {
        if (cancelled) return;
        setRevisions(data);
        setRevisionsPage(1);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "No se pudo cargar el historial de revisiones.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, workspaceTab, revisions, selectedKey]);

  const openBlock = useCallback((key) => go([key]), [go]);

  const changeWorkspaceTab = useCallback(
    (nextTab) => {
      if (!urlKey) return;
      go([urlKey, segmentFromTab(nextTab)], { replace: true });
    },
    [urlKey, go],
  );

  const selectSection = useCallback((nextSection) => {
    setSection(nextSection);
    setNotice("");
  }, []);

  const updateDraft = useCallback((updater) => {
    setFieldErrors({});
    setNotice("");
    setDraft((current) =>
      ensureItemKeys(typeof updater === "function" ? updater(current) : updater),
    );
  }, []);

  const applyServerBlock = useCallback((block) => {
    setActiveBlock(block);
    setDraft(cloneContentData(block.draftData));
    setFieldErrors({});
    setCatalog((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.map((item) =>
          item.key === block.key ? block : item,
        ),
      };
    });
  }, []);

  const handleError = useCallback((err, fallback) => {
    setError(err.message || fallback);
    setConflict(err.code === "CONTENT_CONFLICT");
    setFieldErrors(err.fields || {});
  }, []);

  const saveDraft = useCallback(async () => {
    if (!activeBlock || !draft) return;
    setBusy(true);
    setError("");
    setNotice("");
    setFieldErrors({});
    try {
      const updated = await saveContentDraft(
        activeBlock.key,
        activeBlock.version,
        draft,
      );
      applyServerBlock(updated);
      setNotice(
        `Borrador guardado a las ${formatLimaTime(updated.updatedAt || Date.now()).replace(/\.$/, "")}. La web pública no cambia hasta que pulses «Publicar en la web».`,
      );
    } catch (err) {
      handleError(err, "No se pudo guardar el borrador.");
    } finally {
      setBusy(false);
    }
  }, [activeBlock, draft, applyServerBlock, handleError]);

  const publish = useCallback(async () => {
    if (!activeBlock || !draft) return;
    setBusy(true);
    setError("");
    setNotice("");
    setFieldErrors({});
    try {
      const { block, revision } = await publishContentBlock(
        activeBlock.key,
        activeBlock.version,
        draft,
        summary.trim(),
      );
      applyServerBlock(block);
      setSummary("");
      setRevisions(null);
      setNotice(
        `Cambios publicados en la web pública (revisión #${revision.revisionNumber}).`,
      );
    } catch (err) {
      handleError(err, "No se pudo publicar el bloque.");
    } finally {
      setBusy(false);
    }
  }, [activeBlock, draft, summary, applyServerBlock, handleError]);

  const discardDraft = useCallback(async () => {
    if (!activeBlock) return;
    setBusy(true);
    setError("");
    setNotice("");
    setFieldErrors({});
    try {
      const updated = await discardContentDraft(
        activeBlock.key,
        activeBlock.version,
      );
      applyServerBlock(updated);
      setNotice("Se descartó el borrador pendiente.");
    } catch (err) {
      handleError(err, "No se pudo descartar el borrador.");
    } finally {
      setBusy(false);
    }
  }, [activeBlock, applyServerBlock, handleError]);

  const restoreRevision = useCallback(
    async (revisionNumber) => {
      if (!activeBlock) return;
      setBusy(true);
      setError("");
      setNotice("");
      setFieldErrors({});
      try {
        const { block, revision } = await restoreContentRevision(
          activeBlock.key,
          revisionNumber,
          activeBlock.version,
        );
        applyServerBlock(block);
        await loadRevisions(activeBlock.key, 1);
        setNotice(
          `Se restauró la revisión #${revisionNumber} creando la nueva revisión #${revision.revisionNumber}.`,
        );
      } catch (err) {
        handleError(err, "No se pudo restaurar la revisión.");
      } finally {
        setBusy(false);
      }
    },
    [activeBlock, applyServerBlock, loadRevisions, handleError],
  );

  const reloadActiveBlock = useCallback(async () => {
    if (!selectedKey) return loadCatalog(section);
    setBusy(true);
    setError("");
    setConflict(false);
    setFieldErrors({});
    try {
      const block = await getContentBlock(selectedKey);
      applyServerBlock(block);
      if (workspaceTab === "history") {
        await loadRevisions(selectedKey, revisionsPage);
      }
    } catch (err) {
      setError(err.message || "No se pudo recargar el bloque.");
    } finally {
      setBusy(false);
    }
  }, [
    selectedKey,
    section,
    workspaceTab,
    revisionsPage,
    loadCatalog,
    applyServerBlock,
    loadRevisions,
  ]);

  const resetLocalEdits = useCallback(() => {
    if (!activeBlock) return;
    setDraft(cloneContentData(activeBlock.draftData));
    setFieldErrors({});
    setError("");
  }, [activeBlock]);

  const loadDefaultsIntoDraft = useCallback(() => {
    if (!activeBlock) return;
    setDraft(cloneContentData(activeBlock.defaultData));
    setFieldErrors({});
    setNotice(
      "Se cargaron los valores base en el editor. Guarda borrador o publica para aplicarlos.",
    );
  }, [activeBlock]);

  return {
    section,
    catalog,
    selectedKey,
    activeBlock: isOpen ? activeBlock : null,
    conflict,
    blockLoading: Boolean(urlKey && !isOpen),
    draft,
    dirty,
    workspaceTab,
    summary,
    revisions,
    revisionsPage,
    loading,
    busy,
    error,
    fieldErrors,
    notice,
    setSummary,
    selectSection,
    openBlock,
    changeWorkspaceTab,
    updateDraft,
    saveDraft,
    publish,
    discardDraft,
    restoreRevision,
    goToRevisionsPage: (page) =>
      selectedKey && loadRevisions(selectedKey, page),
    reloadActiveBlock,
    resetLocalEdits,
    loadDefaultsIntoDraft,
  };
}
