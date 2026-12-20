# Technical architecture

These are implementation decisions and validation targets, not descriptions of running software.

## Stack and deployment

Use a Rust host (`tokio`, versioned gRPC/protobuf client, local HTTP/WebSocket service, SQLite) with a Tauri 2 desktop shell and React/TypeScript/Vite UI. Share UI components between desktop overlay, cockpit browser and Ready Room. Pin concrete dependency versions and lockfiles during scaffolding; use compatible maintained releases after the licensing gate. Do not import CIG crates into this GPL repository until their distribution terms have been resolved.

Rust keeps game access, secrets, persistence and permissions out of the renderer. Tauri allows a reusable web UI without making Node a user prerequisite. Its Windows windowing/focus behavior and LAN browser trust onboarding require early spikes. If those fail acceptance, record an ADR selecting a different shell before broad UI work; Electron is a possible fallback with the same host/protocol boundary. Windows 11 x64 is the first validated host; Windows 10, Linux/Wine and macOS host support are not promised. The browser client is independently portable.

Run as the signed-in user, not LocalSystem or administrator. An installer may request narrowly scoped private-network firewall access only when the user enables local devices. Bundle permitted scripts/fonts/data for offline startup; supply an offline WebView2 prerequisite path if the runtime is absent.

```mermaid
flowchart TD
  G["Game: loopback API"] --> H["Local hub: normalize and authorize"]
  L["Permitted local inputs"] --> H
  H --> S["SQLite: personal records"]
  H --> U["Desktop: overlay and Ready Room"]
  H --> D["Paired LAN devices"]
  U --> B["Approved external modules"]
  B --> P["Public data cache"]
  B --> V["Peer chat and voice"]
```

The diagram shows ownership, not unrestricted forwarding. External modules receive separate public or user-authored DTOs. There is no telemetry subscription from the peer worker. A separate command path from authorized local surfaces returns through the hub's validator to the game.

## Proposed repository layout

| Path | Responsibility |
|---|---|
| `apps/desktop` | Tauri tray, windows, hotkeys, PC settings and privileged pairing UI. |
| `apps/web` | Hub-served cockpit/Ready Room browser entry; no server-side rendering or cloud deployment dependency. |
| `packages/ui` | Instrument components, design tokens, layout editor and responsive views. |
| `packages/contracts` | Versioned JSON schemas, generated TS types and compatibility fixtures. |
| `crates/hub` | Process lifecycle, service composition and local API. |
| `crates/game-adapter` | Supported release schema, connection, field mapping and action catalog. |
| `crates/domain` | Normalized state, freshness, activity inference, journal/trade/mining logic. |
| `crates/policy` | Capabilities, consent, local-device authorization and external DTO validation. |
| `crates/storage` | SQLite migrations, local records, cache, export/import. |
| `crates/device-gateway` | LAN clients, scoped serial/HID interfaces and rate adaptation. |
| `crates/peer-session` | Approved identities, session membership and user-authored message protocol. |
| `workers/voice` | Isolated established WebRTC engine; audio and signaling, no game credentials or telemetry feed. |
| `fixtures/synthetic` | Reproducible scenario streams and sanitized parser samples. |
| `docs/decisions` | ADRs with evidence and consequences. |

These directories are targets; scaffolding must establish real build/test commands before the handoff uses them.

## Game adapter

Connect only to a validated loopback endpoint, default `127.0.0.1:2942`. Ask the user to enable the official service and paste its passphrase through PC settings; store it in OS credential storage. Never put it in URLs, screenshots, diagnostics, browser config or exports. Keep LIVE/PTU profiles separate. Do not inspect game memory, extract a schema from its executable or intercept game network traffic.

Pin supported official protocol artifacts with source/version/license provenance. Check actual version using documented information; if no trustworthy negotiation mechanism exists, require the user to select the supported build and confirm it through a compatibility checklist. Do not invent a negotiation RPC. Unknown builds enter read-only diagnostic/unsupported state, with commands off until verified.

Use `TelemetryStream`, `ListTriggerableActions`, `TriggerGameAction`. Handle menus, loading, actor absence, seat changes, restricted actions, game exit and passphrase regeneration independently. A wrong passphrase stops repeated attempts and returns to setup. Exponential reconnect uses bounded jitter and never replays commands.

In the reviewed protocol, frames are situation-dependent and contract details are sent once per revision. Clear absent actor/vehicle modules appropriately; retain contract details only under its specified revision contract. Preserve optional-field presence and a real zero. Frame sequence progress controls freshness; a live TCP connection with a frozen sequence is stale. Use a monotonic local clock for age and separate game time from observed time.

## Data and events

Normalize fields into domain values carrying provenance, units, observation time and quality. Keep raw schema details behind the adapter. Derived values inherit the sensitivity of every input. A manual correction records the correction without overwriting source observations. Simulator and replay use a distinct session/source identity, persistent SIM/REPLAY banners and a command dispatcher that cannot access the live game.

Use bounded latest-state queues for instruments and ordered, bounded event queues for discrete journal events. Avoid recording every frame by default. A short in-memory diagnostic ring is optional; persistent recording requires a separate switch, local retention limit and disk quota. Never discard discrete event order silently when coalescing state updates.

SQLite holds layouts, device scopes, user settings, journal/progress and manually entered plans. Public price/reference caches are separate tables with source/build/fetched-at/expiry. Secrets use credential storage rather than SQLite. Migrations are transactional, backed up and reversible where practical. Full backup, cache export and peer-shared layout export are different operations; peer exports exclude personal records and secrets.

## Command boundary

All desktop, LAN and physical inputs call the same validator. A request must carry an authenticated local surface identity, permitted action, unique request ID, short expiry, current game session and deliberate-user-input context. The host checks the live advertised action list, seat/game state, freshness, rate budget and any confirmation ticket. A peer message, recording, alert, timer or model output cannot call this boundary.

Use the supported native API only in v1. Do not add arbitrary shell, key-injection or macro endpoints to fill missing actions. A set-state control must compare against fresh state before issuing a documented toggle; if the state is unknown, show a toggle with unknown status or disable it. Do not claim idempotent set semantics for an underlying toggle. Deduplicate request IDs across retries; never queue gameplay input while disconnected. Confirm destructive actions with a short-lived host ticket tied to device, action and session. UI pending/acknowledged state is distinct from telemetry-confirmed state.

## Plugins and devices

Start with built-in modules, not arbitrary third-party code execution. A future plugin manifest declares local-data scopes, command scopes, paths/devices, network destinations and license. Separate processes and validated messages are preferred; isolation must be demonstrated rather than inferred from a manifest. No plugin receives an unrestricted hub credential.

Stream Deck/OpenDeck, serial/ESP32 and LEDs implement the same normalized read/command interfaces. Do not expose raw gRPC over LAN. Read-only displays are the pairing default. Firmware must have device identity, protocol version, bounded payloads and fail-safe behavior; USB serial is the first physical-panel route. Do not let a generic IP panel listener bridge arbitrary network callers into commands.

## Initial performance targets

| Metric | Provisional acceptance target |
|---|---|
| Telemetry ingest | Sustain the documented default 20 Hz without unbounded queues. |
| LAN state | Start at 10 Hz; coalesce intermediate instrument states; preserve discrete events. |
| Visible freshness | Mark stale after 2 seconds without sequence progress; offline after 5 seconds/transport close; tune from measured evidence. |
| LAN action response | Under 150 ms p95 from tap to acknowledged API response on the test LAN, excluding game state confirmation. |
| Rendering | Smooth interaction on the named baseline PC/tablet; cap background rendering and disable decorative animation. |
| Game impact | Target under 3% median FPS regression for the default overlay against a repeatable scene; report p95 frame times as well. |
| Resource use | Measure host, renderer and helper CPU/RAM/GPU separately; set final budgets after the shell spike. |

Publish hardware, game build, scene, sampling interval and packaged commit with measurements. These are targets, not current benchmark claims.
