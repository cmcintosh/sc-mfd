import { useCallback, useEffect, useRef, useState } from "react";
import type { ShellSnapshot } from "../../contracts/src/index";
import {
  nativeShell,
  shellAction,
  shellStatus,
  type ShellAction,
} from "./shell-transport";

// One outstanding poll; responses started before an action cannot overwrite its newer result.
export function useShell() {
  const [status, setStatus] = useState<ShellSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const mounted = useRef(false),
    sequence = useRef(0),
    acting = useRef(false);
  useEffect(() => {
    mounted.current = true;
    let polling = false;
    async function refresh() {
      if (!mounted.current || polling || acting.current) return;
      polling = true;
      const id = ++sequence.current;
      try {
        const next = await shellStatus();
        if (mounted.current && id === sequence.current) {
          setStatus(next);
          setError("");
        }
      } catch {
        if (mounted.current && id === sequence.current)
          setError(
            "Shell status unavailable. Use the tray to restore or quit.",
          );
      } finally {
        polling = false;
      }
    }
    void refresh();
    const timer = nativeShell
      ? window.setInterval(() => {
          if (document.visibilityState === "visible") void refresh();
        }, 500)
      : null;
    return () => {
      mounted.current = false;
      ++sequence.current;
      if (timer !== null) window.clearInterval(timer);
    };
  }, []);
  const act = useCallback(async (action: ShellAction) => {
    if (!mounted.current || acting.current) return;
    acting.current = true;
    const id = ++sequence.current;
    setBusy(true);
    setError("");
    try {
      const next = await shellAction(action);
      if (mounted.current && id === sequence.current) setStatus(next);
    } catch {
      if (mounted.current && id === sequence.current)
        setError(
          "Shell request did not complete. Use the tray to restore or quit; status will refresh.",
        );
    } finally {
      acting.current = false;
      if (mounted.current) setBusy(false);
    }
  }, []);
  return { status, busy, error, act };
}
