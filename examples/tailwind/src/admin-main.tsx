import { MotionProvider } from "@99mini/interactions/motion";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AdminApp } from "./admin";
import "./admin.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionProvider>
      <AdminApp />
    </MotionProvider>
  </StrictMode>,
);
