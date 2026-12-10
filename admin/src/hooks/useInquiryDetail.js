import { useEffect, useState } from "react";
import { getInquiry } from "../services/inquiries";

export function useInquiryDetail(expandedId, detailRevision) {
  const detailKey = expandedId ? `${expandedId}:${detailRevision}` : "";
  const [fetched, setFetched] = useState({
    key: "",
    inquiry: null,
    error: "",
  });

  useEffect(() => {
    if (!expandedId) return;
    let current = true;
    getInquiry(expandedId)
      .then((data) => {
        if (current) setFetched({ key: detailKey, inquiry: data, error: "" });
      })
      .catch((failure) => {
        if (current)
          setFetched({
            key: detailKey,
            inquiry: null,
            error: failure.message,
          });
      });
    return () => {
      current = false;
    };
  }, [expandedId, detailKey]);

  return {
    detail: detailKey && fetched.key === detailKey ? fetched.inquiry : null,
    detailError: detailKey && fetched.key === detailKey ? fetched.error : "",
    detailLoading: Boolean(expandedId && fetched.key !== detailKey),
  };
}
