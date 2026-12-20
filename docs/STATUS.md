# Project status

Last updated: 20 December 2026.

## Current state

Planning baseline prepared from all twelve requested overlay/tool references, the official telemetry/plugin sources, UEX documentation and primary WebRTC/Discord/Tauri documentation. Selected code paths were inspected; no reviewed executable, game, audio session or physical device was run. The repository originally contained LICENSE only. That GPL v3 license is preserved.

The implementation backlog is [#1–#25](https://github.com/cmcintosh/sc-mfd/issues), with dependencies and acceptance criteria. This commit contains documentation and workflow templates only. No app implementation, automated test suite or benchmark exists yet.

## Decisions

- One local PC hub, shared overlay/cockpit/Ready Room UI; Windows 11 x64 host first.
- Rust + Tauri 2 + React/TypeScript recommended; #6 must prove Windows focus/overlay behavior before extensive UI work.
- Native official API preferred; no memory access, injection, arbitrary key/macro fallback or executable schema extraction.
- All personal gameplay data and derivatives stay local/paired-LAN. External public datasets, peers and Discord have separate opt-in paths.
- Original AuxHUD-inspired tactile experience and Subliminal-inspired widget arrangement; original code/art rather than copying restricted material.
- P2P user-authored text/trades and voice are intended. Universal direct connectivity is not promised; trusted user-controlled relay is optional.
- Automatic proximity voice and cross-player telemetry are blocked under #19, pending both data availability and a permission basis.
- Optional AI is local-only throughout its entire processing chain. Functional UI does not depend on AI or generated art.

## Open gates

| Gate | Owner issue | Required evidence |
|---|---|---|
| Official interface/version/use and source-distribution compatibility | #2 | Exact official sources/schema mapping and resolved plan for any CIG artifacts under this GPL repository. |
| Windows shell behavior/performance | #6 | Packaged focus, input, transparency, DPI and recovery tests on target system. |
| Browser TLS trust and LAN pairing | #8 | A usable authenticated setup on target devices; no silent insecure fallback. |
| Real game/native controls | #5 / #10 | Supported game build, field/action behavior and failure cases measured. |
| P2P/voice feasibility | #16 / #18 | Selected library rights/packaging, NAT/relay, participant and audio tests. |
| Automatic proximity | #19 | Permitted precise positions/instance semantics and express transfer permission; not established today. |

## Next work

Document #2's evidence and begin #3's simulator scaffold. Then #4 policy and #6 Windows shell as separate reviewable slices. See the handoff for the copyable prompt. No user decision is required to start this authorized implementation plan; hardware-specific claims remain pending actual device selection/testing.

## Planning verification

Source review scope, unresolved URL access and evidence limitations are recorded in RESEARCH.md. Planning checks passed: all relative document links resolve (including the existing repository LICENSE), all 25 issue records exist with resolved dependencies, research metadata parses as JSON, and Markdown code fences/UTF-8 files are valid. Application tests are not applicable to this documentation-only change. Store the resulting commit receipt in the conversation; do not claim runtime validation.
