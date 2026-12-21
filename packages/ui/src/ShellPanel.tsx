import { useShell } from "./useShell";

export function ShellPanel() {
  const { status, busy, error, act } = useShell();
  const disabled = !status?.available || busy;
  return (
    <details className="shell-panel">
      <summary>Windows overlay experiment</summary>
      <p>
        Synthetic instruments only. Borderless/windowed testing is pending.
        Exclusive fullscreen is unsupported.
      </p>
      {!status?.available && (
        <p className="muted">
          Native window controls are unavailable in this browser or platform.{" "}
          <a href="#overlay-preview">Open the visual preview</a>.
        </p>
      )}
      {status?.available && (
        <p className="shell-status" aria-live="polite">
          Overlay: {status.mode} · Tray:{" "}
          {status.trayAvailable ? "ready" : "unavailable"} · Recovery shortcut:{" "}
          {status.shortcut} · Interaction remaining:{" "}
          {Math.ceil(status.leaseRemainingMs / 1000)}s
        </p>
      )}
      {status?.error && (
        <p className="error">
          Shell status: {status.error.replaceAll("_", " ")}. Restore the
          controller or quit from the tray.
        </p>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="shell-controls">
        <button disabled={disabled} onClick={() => void act("show_passive")}>
          Show passive overlay
        </button>
        <button disabled={disabled} onClick={() => void act("interact")}>
          Interact for 30s
        </button>
        <button disabled={disabled} onClick={() => void act("enter_text")}>
          Enter text for 30s
        </button>
        <button disabled={disabled} onClick={() => void act("end_interaction")}>
          Hide overlay
        </button>
        <button
          disabled={disabled || !status?.trayAvailable}
          onClick={() => void act("hide_all")}
        >
          Hide all
        </button>
        <button
          disabled={disabled}
          onClick={() => void act("restore_controller")}
        >
          Restore controller
        </button>
        <button
          disabled={disabled}
          onClick={() => void act(status?.animation ? "static" : "animate")}
        >
          {status?.animation
            ? "Use static instruments"
            : "Use animated test bar"}
        </button>
        <button
          disabled={disabled}
          onClick={() =>
            void act(
              status?.shortcut === "registered"
                ? "disable_shortcut"
                : "enable_shortcut",
            )
          }
        >
          {status?.shortcut === "registered" ? "Disable" : "Enable"}{" "}
          Ctrl+Shift+F11 recovery
        </button>
      </div>
      <p className="muted">
        Passive and pointer modes do not request keyboard focus. Text mode
        explicitly focuses the experiment. Pointer/text target a 30s host lease
        during normal operation; text also ends on focus loss. Native stall
        recovery remains unverified. Recovery resets windows to the primary
        display. A shortcut conflict leaves tray recovery available. No hotkey
        is registered at startup.
      </p>
    </details>
  );
}
