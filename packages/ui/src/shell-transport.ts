import {
  parseShellSnapshot,
  type ShellSnapshot,
} from "../../contracts/src/index";

export const nativeShell = "__TAURI_INTERNALS__" in window;
export type ShellAction =
  | "show_passive"
  | "interact"
  | "enter_text"
  | "end_interaction"
  | "hide_all"
  | "restore_controller"
  | "drag_overlay"
  | "animate"
  | "static"
  | "enable_shortcut"
  | "disable_shortcut";
const unavailable: ShellSnapshot = {
  protocolVersion: 1,
  revision: 0,
  available: false,
  mode: "hidden",
  animation: false,
  trayAvailable: false,
  shortcut: "off",
  leaseRemainingMs: 0,
  error: null,
};
export async function shellStatus(): Promise<ShellSnapshot> {
  if (!nativeShell) return unavailable;
  const { invoke } = await import("@tauri-apps/api/core");
  return parseShellSnapshot(await invoke("overlay_status"));
}
export async function shellAction(action: ShellAction): Promise<ShellSnapshot> {
  if (!nativeShell) throw new Error("Windows shell unavailable");
  const { invoke } = await import("@tauri-apps/api/core");
  return parseShellSnapshot(
    await invoke("overlay_action", { request: { action } }),
  );
}
