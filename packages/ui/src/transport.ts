import {
  parseSimState,
  parsePolicySnapshot,
  type SimState,
  type PolicySnapshot,
} from "../../contracts/src/index";

type Frame = { state: SimState; frameIndex: number; frameCount: number };
const desktop = "__TAURI_INTERNALS__" in window;

export async function getPolicySnapshot(
  signal?: AbortSignal,
): Promise<PolicySnapshot> {
  if (desktop) {
    const { invoke } = await import("@tauri-apps/api/core");
    return parsePolicySnapshot(await invoke("policy_snapshot"));
  }
  const response = await fetch("/sim/v1/network", {
    signal,
    credentials: "omit",
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Local policy unavailable");
  return parsePolicySnapshot(await response.json());
}

export async function getFrame(
  scenario: string,
  index: number,
  signal?: AbortSignal,
): Promise<Frame> {
  let result: unknown;
  if (desktop) {
    const { invoke } = await import("@tauri-apps/api/core");
    result = await invoke("sim_frame", { scenario, index });
  } else {
    const response = await fetch(
      `/sim/v1/frame/${encodeURIComponent(scenario)}/${index}`,
      { signal, credentials: "omit", cache: "no-store" },
    );
    if (!response.ok)
      throw new Error(`Simulator unavailable (${response.status})`);
    result = await response.json();
  }
  if (!result || typeof result !== "object")
    throw new Error("Invalid frame envelope");
  const value = result as Record<string, unknown>;
  if (
    !Number.isSafeInteger(value.frameIndex) ||
    !Number.isSafeInteger(value.frameCount) ||
    (value.frameCount as number) < 1 ||
    (value.frameIndex as number) < 0 ||
    (value.frameIndex as number) >= (value.frameCount as number)
  )
    throw new Error("Invalid frame bounds");
  return {
    state: parseSimState(value.state),
    frameIndex: value.frameIndex as number,
    frameCount: value.frameCount as number,
  };
}
