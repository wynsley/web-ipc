import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ConfirmDialog } from "../components/molecules/confirmDialog";
import { ToastStack } from "../components/molecules/toastStack";
import { FeedbackContext } from "./feedbackContext";

const TOAST_MS = { success: 5000, info: 6000, danger: 9000 };

export function FeedbackProvider({ children }) {
  const [request, setRequest] = useState(null);
  const queue = useRef([]);
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());
  const nextId = useRef(0);

  // Una confirmación a la vez; las demás esperan su turno.
  const active = useRef(null);
  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        const entry = { ...options, resolve };
        if (active.current) {
          queue.current.push(entry);
          return;
        }
        active.current = entry;
        setRequest(entry);
      }),
    [],
  );

  const answer = useCallback((accepted) => {
    const current = active.current;
    const next = queue.current.shift() ?? null;
    active.current = next;
    setRequest(next);
    current?.resolve(accepted);
  }, []);

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    ({ text, tone = "success" }) => {
      if (!text) return;
      nextId.current += 1;
      const id = nextId.current;
      setToasts((current) => [...current.slice(-2), { id, text, tone }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), TOAST_MS[tone] ?? TOAST_MS.success),
      );
    },
    [dismiss],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => clearTimeout(timer));
  }, []);

  const value = useMemo(() => ({ confirm, notify }), [confirm, notify]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <ConfirmDialog request={request} onAnswer={answer} />
      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </FeedbackContext.Provider>
  );
}
