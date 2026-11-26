import { useEffect, useMemo, useRef, useState } from "react";
import { SiteContentContext } from "./siteContentContext";

const REFRESH_MIN_INTERVAL_MS = 30_000;

async function fetchJsonSafe(url, signal) {
  const response = await fetch(url, {
    method: "GET",
    credentials: "omit",
    signal,
  });
  if (!response.ok) return null;
  return response.json().catch(() => null);
}

export function SiteContentProvider({ children }) {
  const [blocks, setBlocks] = useState({});
  const [documents, setDocuments] = useState({});
  const [careers, setCareers] = useState({});
  const [loaded, setLoaded] = useState(false);
  const lastFetchedRef = useRef(0);

  useEffect(() => {
    let active = true;
    let controller = null;

    async function fetchAll(force = false) {
      const now = Date.now();
      if (!force && now - lastFetchedRef.current < REFRESH_MIN_INTERVAL_MS) {
        return;
      }
      controller?.abort();
      controller = new AbortController();
      try {
        const [contentRes, docsRes, careersRes] = await Promise.allSettled([
          fetchJsonSafe("/api/v1/content", controller.signal),
          fetchJsonSafe("/api/v1/documents", controller.signal),
          fetchJsonSafe("/api/v1/careers", controller.signal),
        ]);
        if (!active) return;

        let gotAny = false;
        if (contentRes.status === "fulfilled" && contentRes.value?.data?.blocks) {
          setBlocks(contentRes.value.data.blocks);
          gotAny = true;
        }
        if (docsRes.status === "fulfilled" && docsRes.value?.data?.documents) {
          setDocuments(docsRes.value.data.documents);
          gotAny = true;
        }
        if (careersRes.status === "fulfilled" && careersRes.value?.data?.careers) {
          setCareers(careersRes.value.data.careers);
          gotAny = true;
        }
        if (gotAny) lastFetchedRef.current = Date.now();
      } catch {
        // Conserva valores base o últimos datos publicados si el backend no responde.
      } finally {
        if (active) setLoaded(true);
      }
    }

    fetchAll(true);

    const handleVisible = () => {
      if (document.visibilityState === "visible") fetchAll(false);
    };
    const handleFocus = () => fetchAll(false);

    document.addEventListener("visibilitychange", handleVisible);
    window.addEventListener("focus", handleFocus);
    return () => {
      active = false;
      controller?.abort();
      document.removeEventListener("visibilitychange", handleVisible);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const value = useMemo(
    () => ({ blocks, documents, careers, loaded }),
    [blocks, documents, careers, loaded],
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
}
