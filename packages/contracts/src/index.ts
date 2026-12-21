import validateState from "./validate-state.mjs";
import validatePolicy from "./validate-policy.mjs";
import validateShell from "./validate-shell.mjs";
import type { ShellSnapshot } from "./generated-shell";
export type { ShellSnapshot } from "./generated-shell";
import type { PolicySnapshot } from "./generated-policy";
export type { PolicySnapshot } from "./generated-policy";
export type { SimState } from "./generated-state";
export type { ActionIntent } from "./generated-action-intent";
import type { SimState } from "./generated-state";

export function parseSimState(input: unknown): SimState {
  if (!validateState(input))
    throw new Error("Invalid simulator state contract");
  return input as SimState;
}

export function parsePolicySnapshot(input: unknown): PolicySnapshot {
  if (!validatePolicy(input)) throw new Error("Invalid policy snapshot");
  const value = input as PolicySnapshot;
  if (new Set(value.capabilities.map((entry) => entry.capability)).size !== 7)
    throw new Error("Duplicate policy capability");
  return value;
}

export function parseShellSnapshot(input: unknown): ShellSnapshot {
  if (!validateShell(input)) throw new Error("Invalid shell snapshot");
  return input as ShellSnapshot;
}
