import validateState from "./validate-state.mjs";
export type { SimState } from "./generated-state";
export type { ActionIntent } from "./generated-action-intent";
import type { SimState } from "./generated-state";

export function parseSimState(input: unknown): SimState {
  if (!validateState(input))
    throw new Error("Invalid simulator state contract");
  return input as SimState;
}
