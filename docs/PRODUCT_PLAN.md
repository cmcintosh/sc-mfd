# Product plan

Planning baseline: 20 December 2026. Working name: SC MFD.

## The experience

Build a cockpit instrument system that stays out of the player's way. AuxHUD informs the tactile cockpit experience; Subliminal informs the lightweight overlay and widget arrangement. All surfaces share the same data model, controls, themes and saved activity profiles.

| Surface | Purpose | Default behavior |
|---|---|---|
| Flight overlay | A small status rail and a few pinned widgets over borderless Star Citizen. | Click-through during play; explicit edit/interaction mode. A hotkey hides it immediately. |
| Cockpit | A touch-friendly instrument panel on a tablet, phone, ultrawide display or spare monitor. | Large controls; explicit read-only/control permissions; independent pages per device. |
| Ready Room | Planning, records, setup and communications. | Conventional desktop/tablet navigation; no compulsory online account. |

Example session: launch the hub, connect to the local game, scan a pairing QR and choose a Flight profile on a tablet. The overlay shows the tracked contract and a warning rail; the tablet shows shield, flight and power instruments. Changing seat proposes the appropriate page without interrupting a manually selected one. After landing, the Ready Room opens the local session record and a locally calculated trade route using the last permitted public price refresh. Joining friends is a separate explicit action with a visible network mode.

## Feature families

| Area | First useful release | Expansion |
|---|---|---|
| Instruments | Connection status, flight, vitals, hull/shields, fuel, master/operator modes, tracked contract, supported native controls. | Quantum views, system warnings, per-seat and per-ship presets, supported debug stats. |
| Layout | Compact rail, draggable/resizable widgets, tab stacks, lock mode, three activity presets. | Portable layout packs, per-device overrides, multi-monitor profiles and advanced editor. |
| Personal progress | Local journal/session log, mission list and manually maintained blueprint checklist with provenance. | Reliable permitted log parsing, reward/collection helpers, crafting material shopping lists, optional local badges. |
| Trade/hauling | Optional UEX cache, local price board, route comparison, cargo/credit constraints and estimated net return. | Multi-stop routes, cargo packing, shopping lists, manual transactions and crew payout calculations. |
| Mining/salvage | Reference calculator, manually entered scans, timers and crew split. | Opt-in local OCR with confidence/correction; refinery queue; salvage reference tools where supported. |
| Devices | Paired browser display, spare monitor, phone portrait/tablet landscape, selected game actions. | Stream Deck/OpenDeck, button boxes, serial/ESP32, LED indicators, calibrated bezel layouts, hardware-specific haptics. |
| Communications | Explicit peer invitations, text, manually authored listings and user-selected crew/area channels. | Small-group P2P voice, trusted self-hosted networking, optional Discord adapter. |
| Intelligence | Deterministic alerts and calculators. | Optional local STT/LLM/TTS assistant with narrow, confirmed actions. |
| Ready Room | Settings, network permissions, local records, trade and device management. | Loadout comparison, owned-fleet notes, reference star map, shopping/crafting and replay. |

Every live panel has a source, freshness and supported/unsupported state. Local changes and manual overrides are labeled. Planned values do not masquerade as telemetry. UI calculators label estimates, dataset version and assumptions; charts do not imply server-authoritative prices or guaranteed profits.

## Explicit exclusions and gates

- No vendor-hosted identity, telemetry collection, social database, required cloud login, analytics or automatic diagnostic upload.
- No memory reads, game hooks, packet interception, hidden contacts, targeting assistance, automation loop or bot.
- No remote controls for another player's game. P2P sessions cannot reach the local command dispatcher.
- No automatic nearby-player discovery or meter-based spatial voice until both permitted position data and transfer permission are established. The current published schema and terms do not establish them.
- No global order book, escrow, aUEC movement or authoritative reputation system. Peer listings are coordination messages; the trade happens manually in game.
- No privileged arbitrary website widget. External sites open in the user's browser with a clear action; no referrer containing game data.
- No bundled CIG models, logos, sounds, extracted schemas or restricted art without the applicable rights. Start with original vector instruments and synthetic ship silhouettes.
- No mandatory AI. No telemetry-conditioned gameplay actions, even if an AI or timer recommends them.

## Privacy modes

Start in **Local**: loopback only, no application-originated internet connections. **Local devices** adds approved paired LAN peripherals. **Selected services** independently allows public UEX data or updates. **Peer session** adds explicitly approved participants and any selected infrastructure. **Discord** is separately enabled and visibly centralized. Modes are additive capabilities, not one large Accept All switch. All can be revoked from the PC; a single Stop Sharing control ends peer activity and external integrations.

Network metadata cannot disappear: approved data hosts see connection metadata, direct peers see network addresses, and selected relays see connection timing/addresses. Show that plainly when enabling each path.

## Release success

1. A new user can explore all core views with synthetic data, offline, without an account.
2. A supported Windows/game build supplies correctly labeled, fresh values and advertises actionable controls. Unsupported fields stay visibly unavailable.
3. A paired supported tablet reconnects after Wi-Fi loss, restores its layout and never duplicates a game action.
4. The packaged core makes zero nonlocal network connections in Local mode. Pairing and optional services pass their specific egress tests.
5. The overlay preserves game input/focus and handles mixed DPI, monitor changes and borderless rendering.
6. P2P voice is described as direct or relayed accurately. Connection failure leaves local instruments usable.
7. The first release is useful before social networking, AI, 3D assets or haptics exist.
