import { useEffect, useState } from "react";
import { useUnsavedChanges } from "../context/unsavedChangesContext";
import {
  deleteCampaign,
  finishCampaign,
  getCurrentCampaign,
  listCampaignHistory,
  publishCampaign,
  unpublishCampaign,
} from "../services/admissionCampaigns";

export function useAdmissionCampaigns() {
  const { confirmExit } = useUnsavedChanges();
  const [tab, setTab] = useState("current");
  const [historyPage, setHistoryPage] = useState(1);
  const [revision, setRevision] = useState(0);

  const currentKey = `current:${revision}`;
  const historyKey = `history:${historyPage}:${revision}`;

  const [currentFetched, setCurrentFetched] = useState({
    key: "",
    data: null,
    error: "",
  });
  const [historyFetched, setHistoryFetched] = useState({
    key: "",
    data: null,
    error: "",
  });

  const [editor, setEditor] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    getCurrentCampaign()
      .then((data) => {
        if (active) setCurrentFetched({ key: currentKey, data, error: "" });
      })
      .catch((failure) => {
        if (active)
          setCurrentFetched({
            key: currentKey,
            data: null,
            error: failure.message,
          });
      });
    return () => {
      active = false;
    };
  }, [currentKey]);

  useEffect(() => {
    if (tab !== "history") return;
    let active = true;
    listCampaignHistory(historyPage)
      .then((data) => {
        if (active) setHistoryFetched({ key: historyKey, data, error: "" });
      })
      .catch((failure) => {
        if (active)
          setHistoryFetched({
            key: historyKey,
            data: null,
            error: failure.message,
          });
      });
    return () => {
      active = false;
    };
  }, [tab, historyPage, historyKey]);

  const currentLoaded = currentFetched.key === currentKey;
  const currentData = currentLoaded ? currentFetched.data : null;
  const campaign = currentData?.campaign ?? null;
  const historyCount = currentData?.historyCount ?? null;

  const historyData =
    historyFetched.key === historyKey ? historyFetched.data : null;

  const error =
    actionError ||
    (tab === "current"
      ? currentLoaded
        ? currentFetched.error
        : ""
      : historyFetched.key === historyKey
        ? historyFetched.error
        : "");

  function refresh() {
    setEditor(null);
    setConfirmAction(null);
    setActionError("");
    setRevision((value) => value + 1);
  }

  function selectTab(nextTab) {
    if (busy || nextTab === tab || !confirmExit()) return;
    setEditor(null);
    setConfirmAction(null);
    setActionError("");
    setNotice("");
    setTab(nextTab);
  }

  function openCreate(template = null) {
    if (busy || campaign || !confirmExit()) return;
    setConfirmAction(null);
    setActionError("");
    setNotice("");
    setTab("current");
    setEditor({ mode: "create", template });
  }

  function openEdit() {
    if (busy || !campaign || !confirmExit()) return;
    setConfirmAction(null);
    setActionError("");
    setNotice("");
    setEditor((current) =>
      current?.mode === "edit" ? null : { mode: "edit", campaign },
    );
  }

  function closeEditor() {
    setEditor(null);
  }

  function requestConfirm(kind) {
    if (busy || !confirmExit()) return;
    setEditor(null);
    setActionError("");
    setNotice("");
    setConfirmAction((current) => (current === kind ? null : kind));
  }

  function goToHistoryPage(nextPage) {
    if (busy || nextPage < 1) return;
    setActionError("");
    setHistoryPage(nextPage);
  }

  async function publish() {
    if (busy || !campaign || campaign.status !== "draft" || !confirmExit())
      return;
    setBusy(true);
    setActionError("");
    setNotice("");
    try {
      await publishCampaign(campaign);
      setNotice(
        "Convocatoria publicada. Ya es visible para los postulantes en /admissions.",
      );
      refresh();
    } catch (failure) {
      setActionError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function unpublish() {
    if (busy || !campaign || campaign.status !== "published" || !confirmExit())
      return;
    setBusy(true);
    setActionError("");
    setNotice("");
    try {
      await unpublishCampaign(campaign);
      setNotice(
        "Convocatoria pasada a borrador. Dejó de mostrarse en la web hasta que vuelvas a publicarla.",
      );
      refresh();
    } catch (failure) {
      setActionError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmFinish() {
    if (busy || !campaign) return;
    setBusy(true);
    setActionError("");
    setNotice("");
    try {
      await finishCampaign(campaign);
      setNotice(
        `Convocatoria «${campaign.title}» finalizada y movida al Historial. Ya puedes preparar la siguiente convocatoria cuando corresponda.`,
      );
      setHistoryPage(1);
      refresh();
    } catch (failure) {
      setActionError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (busy || !campaign || campaign.status !== "draft") return;
    setBusy(true);
    setActionError("");
    setNotice("");
    try {
      await deleteCampaign(campaign);
      setNotice(`Borrador «${campaign.title}» descartado.`);
      refresh();
    } catch (failure) {
      setActionError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return {
    tab,
    campaign,
    currentLoaded,
    historyCount,
    historyPage,
    historyData,
    editor,
    confirmAction,
    busy,
    error,
    notice,
    setNotice,
    setConfirmAction,
    selectTab,
    openCreate,
    openEdit,
    closeEditor,
    requestConfirm,
    goToHistoryPage,
    publish,
    unpublish,
    confirmFinish,
    confirmDelete,
    refresh,
  };
}
