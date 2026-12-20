import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SimulatorApp } from "../../../packages/ui/src/SimulatorApp";
import "../../../packages/ui/src/style.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SimulatorApp />
  </StrictMode>,
);
