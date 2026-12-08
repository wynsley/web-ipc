import { createContext, useContext } from "react";

export const SiteContentContext = createContext({
  blocks: {},
  documents: {},
  careers: {},
  loaded: false,
});

export function useSiteContent() {
  return useContext(SiteContentContext);
}

export function useSiteBlock(key) {
  const { blocks } = useSiteContent();
  return blocks?.[key] ?? null;
}

export function usePublishedDocuments() {
  const { documents } = useSiteContent();
  return documents ?? {};
}

export function usePublishedCareer(slug) {
  const { careers } = useSiteContent();
  return careers?.[slug] ?? null;
}

export function usePublishedCareers() {
  const { careers } = useSiteContent();
  return careers ?? {};
}
