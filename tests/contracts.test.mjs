import validateShell from "../packages/contracts/src/validate-shell.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import validate from "../packages/contracts/src/validate-state.mjs";
import validatePolicy from "../packages/contracts/src/validate-policy.mjs";
import validateAction from "../packages/contracts/src/validate-action-intent.mjs";

const names = [
  "menu",
  "on-foot",
  "eva",
  "flight",
  "mining",
  "quantum",
  "death",
  "stale",
  "reconnect",
];
async function fixture(name) {
  return JSON.parse(
    await readFile(
      new URL(`../fixtures/synthetic/${name}.json`, import.meta.url),
    ),
  );
}
test("every synthetic scenario frame satisfies the versioned state contract", async () => {
  for (const name of names)
    for (const state of await fixture(name)) {
      assert.equal(validate(state), true, JSON.stringify(validate.errors));
      assert.equal(state.scenario, name);
    }
});
test("zero/false remain values while absent modules and unknown altitude stay null", async () => {
  const [parked, flying] = await fixture("flight");
  assert.equal(parked.vehicle.speed.value, 0);
  assert.equal(parked.vehicle.altitude.value, 0);
  assert.equal(flying.vehicle.gearDeployed.value, false);
  assert.equal((await fixture("menu"))[0].actor, null);
  assert.equal((await fixture("on-foot"))[0].vehicle, null);
  assert.equal((await fixture("quantum"))[0].vehicle.altitude.value, null);
});
test("contract rejects version/source confusion, absent required fields and unknown fields", async () => {
  const baseline = (await fixture("flight"))[0];
  for (const modify of [
    (s) => {
      s.protocolVersion = 2;
    },
    (s) => {
      s.mode = "live";
    },
    (s) => {
      s.vehicle.speed.origin = "game_api";
    },
    (s) => {
      delete s.actor;
    },
    (s) => {
      s.gameSecret = "never";
    },
    (s) => {
      s.vehicle.speed.quality = "unavailable";
    },
  ]) {
    const bad = structuredClone(baseline);
    modify(bad);
    assert.equal(validate(bad), false);
  }
});
test("stale fixture retains sequence and reconnect clears modules before a new session", async () => {
  const [before, stale] = await fixture("stale");
  assert.equal(before.revision, stale.revision);
  assert.equal(stale.vehicle.speed.quality, "stale");
  const [offline, connecting, reconnected] = await fixture("reconnect");
  assert.equal(offline.actor, null);
  assert.equal(connecting.vehicle, null);
  assert.equal(reconnected.connection, "simulator");
  assert.notEqual(offline.sessionId, reconnected.sessionId);
});
test("action-intent schema is an inert format and validates holds/extra fields", () => {
  const intent = {
    protocolVersion: 1,
    requestId: "request-1",
    sessionId: "sim-training-001",
    actionId: "not-dispatched",
    createdAt: "2026-01-01T00:00:00Z",
    expiresAt: "2026-01-01T00:00:01Z",
  };
  assert.equal(validateAction(intent), true);
  assert.equal(validateAction({ ...intent, holdMs: 10001 }), false);
  assert.equal(validateAction({ ...intent, shell: "no" }), false);
});

test("policy snapshot rejects enabled transports, active connections and data-bearing ledger fields", () => {
  const baseline = {
    protocolVersion: 1,
    mode: "local",
    activeExternalConnections: 0,
    capabilities: [
      "lan_devices",
      "public_data",
      "updates",
      "peer_session",
      "peer_infrastructure",
      "microphone",
      "discord",
    ].map((capability) => ({ capability, consented: false, available: false })),
    recentEvents: [
      { sequence: 1, capability: null, result: "transport_unavailable" },
    ],
  };
  assert.equal(validatePolicy(baseline), true);
  for (const modify of [
    (p) => {
      p.activeExternalConnections = 1;
    },
    (p) => {
      p.capabilities[0].available = true;
    },
    (p) => {
      p.recentEvents[0].body = "synthetic-secret";
    },
    (p) => {
      p.recentEvents[0].result = "https://private.invalid/";
    },
    (p) => {
      p.secret = "synthetic-secret";
    },
  ]) {
    const bad = structuredClone(baseline);
    modify(bad);
    assert.equal(validatePolicy(bad), false);
  }
});

test("shell snapshot rejects invented capabilities, unbounded leases and unknown fields", () => {
  const baseline = {
    protocolVersion: 1,
    revision: 0,
    available: true,
    mode: "text",
    animation: false,
    trayAvailable: true,
    shortcut: "off",
    leaseRemainingMs: 30000,
    error: null,
  };
  assert.equal(validateShell(baseline), true);
  for (const modify of [
    (s) => {
      s.mode = "keyboard_injection";
    },
    (s) => {
      s.leaseRemainingMs = 30001;
    },
    (s) => {
      s.leaseRemainingMs = -1;
    },
    (s) => {
      s.credential = "synthetic";
    },
    (s) => {
      s.shortcut = "any_key";
    },
  ]) {
    const bad = structuredClone(baseline);
    modify(bad);
    assert.equal(validateShell(bad), false);
  }
});
