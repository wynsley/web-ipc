import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AdminApp } from "./adminApp";
import "./index.css";
import { FeedbackProvider } from "./context/feedback";
import { UnsavedChangesProvider } from "./context/unsavedChanges";

const router = createBrowserRouter(
  [
    {
      path: "*",
      element: (
        <FeedbackProvider>
          <UnsavedChangesProvider>
            <AdminApp />
          </UnsavedChangesProvider>
        </FeedbackProvider>
      ),
    },
  ],
  { basename: "/admin" },
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
