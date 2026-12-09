import { createContext, useContext } from "react";

// Datos que muestra hoy la web para el bloque abierto (publicado o base). Los
// editores de listas lo usan para marcar qué elementos cambian al publicar.
export const ContentLiveContext = createContext(null);

export const useContentLive = () => useContext(ContentLiveContext);
