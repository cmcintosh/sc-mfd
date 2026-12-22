import { useEffect, useRef, useState } from "react";
import { nativeShell } from "./shell-transport";
import { useShell } from "./useShell";

export function OverlayView() {
  const { status, busy, error, act } = useShell();
  const [preview, setPreview] = useState("passive");
  const [note, setNote] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    document.documentElement.classList.add("overlay-document");
    return () => document.documentElement.classList.remove("overlay-document");
  }, []);
  const liveNative =
    nativeShell &&
    status?.available === true &&
    window.location.hash !== "#overlay-preview";
  const mode = liveNative ? status.mode : preview;
  useEffect(() => {
    setNote("");
    if (mode === "text") input.current?.focus();
  }, [mode, status?.revision]);
  const interactive = mode === "pointer" || mode === "text";
  return (
    <main className={`overlay-preview ${liveNative ? "native" : "browser"}`}>
      {!liveNative && (
        <section className="preview-controls">
          <a href="#">Return to simulator</a>
          <p>
            Visual preview · native focus, transparency and click-through are
            unavailable here.
          </p>
          <label>
            Preview mode{" "}
            <select
              value={preview}
              onChange={(event) => setPreview(event.target.value)}
            >
              <option value="passive">Passive</option>
              <option value="pointer">Pointer</option>
              <option value="text">Text entry</option>
            </select>
          </label>
        </section>
      )}
      <section
        className={`overlay-glass ${liveNative && status?.animation ? "animated" : ""}`}
        aria-label="Synthetic overlay preview"
      >
        <div className="overlay-rail">
          <strong>SIM · SC MFD</strong>
          <span>
            {mode.toUpperCase()}
            {interactive && liveNative
              ? ` · ${Math.ceil((status?.leaseRemainingMs ?? 0) / 1000)}s`
              : ""}
          </span>
        </div>
        <div className="overlay-readings">
          <div>
            <span>VELOCITY</span>
            <b>
              0 <small>m/s</small>
            </b>
          </div>
          <div>
            <span>FUEL</span>
            <b>
              72 <small>%</small>
            </b>
          </div>
          <div>
            <span>SHIELDS</span>
            <b>
              90 <small>%</small>
            </b>
          </div>
        </div>
        <div
          className="test-track"
          aria-label={
            liveNative && status?.animation
              ? "Animated synthetic test bar"
              : "Static synthetic test bar"
          }
        >
          <span />
        </div>
        {mode === "text" && (
          <label className="overlay-note">
            Temporary typing test{" "}
            <input
              ref={input}
              autoComplete="off"
              spellCheck={false}
              value={note}
              maxLength={256}
              onChange={(event) => setNote(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && liveNative)
                  void act("end_interaction");
              }}
            />
          </label>
        )}
        {interactive && liveNative && (
          <div className="overlay-buttons">
            <button
              disabled={busy}
              onPointerDown={(event) => {
                if (event.button === 0) void act("drag_overlay");
              }}
            >
              Move panel
            </button>
            <button disabled={busy} onClick={() => void act("end_interaction")}>
              Finish and hide
            </button>
          </div>
        )}
        <p className="overlay-caption">
          SYNTHETIC FIXTURE · NO GAME CONNECTION{error ? ` · ${error}` : ""}
        </p>
      </section>
    </main>
  );
}
