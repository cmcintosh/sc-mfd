import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { SimulatorApp } from "../../../packages/ui/src/SimulatorApp";
import { OverlayView } from "../../../packages/ui/src/OverlayView";
import "../../../packages/ui/src/style.css";

function App() {
  const [overlay, setOverlay] = useState(
    ["#overlay", "#overlay-preview"].includes(window.location.hash),
  );
  useEffect(() => {
    const changed = () =>
      setOverlay(
        ["#overlay", "#overlay-preview"].includes(window.location.hash),
      );
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);
  return overlay ? <OverlayView /> : <SimulatorApp />;
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
