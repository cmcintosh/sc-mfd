# Proposed v1 contracts

Implement these as versioned schemas in the scaffold. Names are project contracts, not claims about CIG field names. Map each game field only after inspecting the pinned official schema.

## Field and state model

```typescript
type Quality = 'live' | 'manual' | 'estimated' | 'stale' | 'unavailable';
type Origin = 'game_api' | 'game_log' | 'local_ocr' | 'public_data' | 'user' | 'simulator' | 'replay';
type Sensitivity = 'public_reference' | 'user_authored_shareable' | 'local_personal' | 'secret';

interface Reading<T> {
  value: T | null;
  unit: string | null;
  quality: Quality;
  origin: Origin;
  sensitivity: Sensitivity;
  observedAt: string;       // local observation, RFC 3339 UTC
  sourceVersion: string;    // schema, dataset or parser revision
  confidence?: number;     // OCR/estimate only, 0..1
  reason?: string;          // stable reason code when unavailable/stale
}
```

`null` is unknown; `0`, `false` and empty-but-valid states are preserved. A value can be stale and still visible with its age. Store a monotonic timestamp internally; wall time is display/export only. Declaring `origin: 'user'` does not declassify a programmatically copied telemetry value. Enforce allowed construction paths in the host.

State families: `connection`, `game`, `actor`, `vehicle`, `weapons`, `contract`, `activity`, `alerts`. Distinguish `disabled`, `connecting`, `auth_required`, `live`, `stale`, `offline`, `unsupported`, `simulator`, `replay`. Clear session-scoped caches on session change. Store contract details by revision under the specific upstream semantics.

## Local HTTP and stream API

| Proposed operation | Authorization and semantics |
|---|---|
| `GET /v1/health` | Minimal service/version response only. No player info or paths. |
| `POST /v1/pair/redeem` | One-use bootstrap, expiry/rate limit, established TLS trust; PC approval required. |
| `GET /v1/capabilities` | Authenticated per-device supported fields/pages/actions, versioned. No game passphrase. |
| `GET /v1/state` | Authenticated, scope-filtered full snapshot plus revision/session ID. |
| `WSS /v1/stream` | Authenticated subscription with scope filtering, backpressure and periodic resync. Check Origin before upgrade. |
| `POST /v1/actions` | Authenticated local control grant and all host command guards. Bounded JSON body. |
| `POST /v1/confirmations` | Short-lived destructive-action ticket bound to principal, action, session and intent. |
| PC-only settings/pair/revoke/export | Desktop IPC or a separate PC-only authenticated surface; never exposed just because the address is loopback. |

Validate exact Host/Origin allowlists, IPv4/IPv6 interface bindings, methods/content type, credential lifetime and message limits. No wildcard CORS. Browser same-origin is not sufficient authentication. Do not accept arbitrary endpoint URLs, filesystem paths, plugin names or action script text from local devices. Authorize after decoding and on every action, not only at pairing.

Stream envelopes contain `protocolVersion`, `sessionId`, `revision`, `kind` (`snapshot`, `delta`, `event`, `capabilities`, `heartbeat`), timestamp and payload. A delta includes its base revision; missing/mismatched revisions force a new snapshot. Command acknowledgments travel separately from state. Duplicate events use IDs; do not infer progress from message arrival if sequence is frozen.

## Game action request

```typescript
interface ActionIntent {
  protocolVersion: 1;
  requestId: string;
  sessionId: string;
  actionId: string;          // discovered permitted native action
  createdAt: string;
  expiresAt: string;         // host checks skew and short lifetime
  holdMs?: number;           // only if upstream marks action holdable
  confirmationId?: string;
}
```

Principal/scope comes from authentication, never a client-supplied trusted flag. The host records local receipt time, checks bounded clock skew/intent lifetime, and deduplicates IDs. A duplicate returns the prior outcome without dispatching again. Return `rejected`, `sent`, `acknowledged` or `failed`, with stable reasons. Upstream acceptance is not proof that a switch changed; fresh telemetry supplies confirmation where available. Never retry a gameplay action automatically on timeout or reconnect. Persist enough deduplication/session state to make restarts fail closed.

## Peer contracts

Use a separate protocol and separate process API from the local instrument service. No generic JSON state relay.

| Object | Allowed fields and constraints |
|---|---|
| Session invite | Protocol version, random session identifier, inviter public identity, expiry, permitted signaling method and identity-bound negotiation material. No permanent bearer secret in a public link. |
| Member | Application public identity, self-selected display name, granted session rights. Do not assert verified RSI identity. |
| Message | Unique ID, sender, session, bounded user-authored text, timestamp/expiry, integrity/authentication from established transport. Plain text or a narrow sanitized format; no active HTML. |
| Trade offer | Author, offer ID/revision/expiry, manual item reference, quantity, price and meeting text. No inferred cargo/credits/position. |
| Layout share | Schema version and allowed widget/layout/style parameters only. No scripts, executable plugins, external resource URLs or personal field values. |
| Voice signaling | Restricted WebRTC session setup bound to the accepted member/session. IP candidates are sensitive metadata, transient by default. |

Bound initial text to 4 KiB and data-channel messages to a documented limit (start 16 KiB); reject unknown message types, excessive nesting and compressed payload bombs. Use expiry, per-peer quotas, replay detection and session scoping. Peer-originated messages can never become `ActionIntent` or retrieve a `Reading` from the local hub. Future allowed telemetry sharing requires a new protocol and an explicit approved decision; it is not an extension field silently accepted in v1.

## Implemented simulator subset (issue #3)

The scaffold implements original `packages/contracts/state.schema.json` and `action-intent.schema.json`, generated TypeScript/standalone validators, and typed synthetic Rust frames. This is not CIG's protocol. The simulator state permits only mode/origin `simulator`, synthetic public-reference readings and nine named scenarios. It contains no player identity, credential or gameplay-dispatch capability. The ActionIntent schema is an inert format; semantic authorization, replay/lifetime guards and live dispatch are not implemented.

Read-only `/sim/v1/scenarios`, `/sim/v1/frame/<scenario>/<index>` and `/sim/v1/capabilities` are implemented. The broader `/v1` pairing/stream/action plan above remains future work; both action routes refuse dispatch in this binary. See [development instructions](DEVELOPMENT.md) for exact commands and boundaries.

## Synthetic policy snapshot (#4 partial)

GET `/sim/v1/network` (loopback host) and native `policy_snapshot` return the project-owned strict [policy schema](../packages/contracts/policy.schema.json). It has seven independent capability categories, `available: false` for each, `activeExternalConnections: 0`, and a bounded ledger of sequence/optional capability/static denial code. The renderer checks the generated validator and rejects duplicate categories. It cannot create consent, open a remote connection or receive credentials. `/sim/v1/network/` is a refused namespace, not a public proxy. Both frame paths check compiled fixture source metadata before serialization. This snapshot is specific to the current finite simulator and must change under review before a real transport can be advertised. See [ADR-0002](decisions/ADR-0002-finite-policy-foundation.md).
