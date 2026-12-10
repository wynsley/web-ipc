import { createContext, useContext } from "react";

// Confirmaciones y avisos flotantes compartidos por todo el panel.
export const FeedbackContext = createContext(null);

// confirm({ title, message, confirmText, cancelText, tone }) → Promise<boolean>
// notify({ text, tone }) muestra un aviso flotante que se cierra solo.
export const useFeedback = () => useContext(FeedbackContext);
