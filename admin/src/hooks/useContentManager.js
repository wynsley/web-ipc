import { ensureItemKeys } from "../helpers/itemKeys";
import { useCallback, useEffect, useState } from "react";
import { useDraftGuard } from "../context/unsavedChangesContext";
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
  const [workspaceTab, setWorkspaceTab] = useState("edit");
  const [summary, setSummary] = useState("");
  const [revisions, setRevisions] = useState(null);
  const [revisionsPage, setRevisionsPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [notice, setNotice] = useState("");

  const dirty = Boolean(
    activeBlock &&
    draft &&
    !areContentValuesEqual(draft, activeBlock.draftData),
  );
  const confirmExit = useDraftGuard(dirty, busy);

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
  }, [section]);

  const loadRevisions = useCallback(async (key, page = 1) => {
    try {
      const data = await listContentRevisions(key, page);
      setRevisions(data);
      setRevisionsPage(page);
    } catch (err) {
      setError(err.message || "No se pudo cargar el historial de revisiones.");
    }
  }, []);

  const openBlock = useCallback(
    async (key) => {
      if (dirty && !(await confirmExit())) return;
      setBusy(true);
      setError("");
      setFieldErrors({});
      setNotice("");
      setSummary("");
      setWorkspaceTab("edit");
      try {
        const block = await getContentBlock(key);
        setSelectedKey(key);
        setActiveBlock(block);
        setDraft(cloneContentData(block.draftData));
        setRevisions(null);
        setRevisionsPage(1);
      } catch (err) {
        setError(err.message || "No se pudo abrir el bloque seleccionado.");
      } finally {
        setBusy(false);
      }
    },
    [dirty, confirmExit],
  );

  const closeBlock = useCallback(async () => {
    if (dirty && !(await confirmExit())) return;
    setSelectedKey(null);
    setActiveBlock(null);
    setDraft(null);
    setRevisions(null);
    setFieldErrors({});
    setError("");
    setSummary("");
    loadCatalog(section);
  }, [dirty, confirmExit, loadCatalog, section]);

  const changeWorkspaceTab = useCallback(
    (nextTab) => {
      setWorkspaceTab(nextTab);
      if (nextTab === "history" && selectedKey && !revisions) {
        loadRevisions(selectedKey, 1);
      }
    },
    [selectedKey, revisions, loadRevisions],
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
    activeBlock,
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
    closeBlock,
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
