# Project status

Last updated: 20 December 2026.

## Current state

Planning baseline prepared from all twelve requested overlay/tool references, the official telemetry/plugin sources, UEX documentation and primary WebRTC/Discord/Tauri documentation. Selected code paths were inspected; no reviewed executable, game, audio session or physical device was run. The repository originally contained LICENSE only. That GPL v3 license is preserved.

The implementation backlog is [#1–#25](https://github.com/cmcintosh/sc-mfd/issues), with dependencies and acceptance criteria. Issue #2's finite primary-source investigation is documented in the [capability review](API_CAPABILITY_REVIEW.md), [provenance record](evidence/official-api-2026-12-20.json) and [ADR-0001](decisions/ADR-0001-official-api-and-distribution-gates.md). Issue #3 adds an original synthetic-only Rust host/domain, shared React/TypeScript browser view, Windows Tauri shell entry, generated project contracts, nine scenario fixtures and CI. No live game adapter, account, LAN pairing or real action dispatcher exists. See [development](DEVELOPMENT.md) and [dependencies](DEPENDENCIES.md).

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
| Official interface/version/use and source-distribution compatibility | #2 investigation recorded; #5/#24 retain the product gate | Pinned schema/terms findings are documented. Reconcile release/docs 5.0.4 vs SDK_VERSION Alpha 5.0.0, and resolve rights/distribution arrangement before importing CIG artifacts. No compatibility/legal clearance is claimed. |
| Windows shell behavior/performance | #6 | Packaged focus, input, transparency, DPI and recovery tests on target system. |
| Browser TLS trust and LAN pairing | #8 | A usable authenticated setup on target devices; no silent insecure fallback. |
| Real game/native controls | #5 / #10 | Supported game build, field/action behavior and failure cases measured. |
| P2P/voice feasibility | #16 / #18 | Selected library rights/packaging, NAT/relay, participant and audio tests. |
| Automatic proximity | #19 | Permitted precise positions/instance semantics and express transfer permission; not established today. |

## Next work

Review #3's simulator branch, then implement #4 policy and #6 Windows shell as separate reviewable slices. The original scaffold does not clear any CIG artifact/live integration gate. Hardware-specific claims remain pending actual device testing.

## Issue #2 verification

Fresh primary-source reads pinned both official repositories and matching proto blob IDs. The SDK release's annotated tag was resolved to its commit; its reported archive digest was recorded but the archive was not downloaded or verified. The root LICENSE blob remains `f288702d2fa16d3cdf0035b15a9fcbc552cd88e7`. Local relative-link/JSON/code-fence and whitespace checks are the applicable validation for this documentation change. No runtime, packaged-network, Windows, game or device result is implied.

## Planning verification

Source review scope, unresolved URL access and evidence limitations are recorded in RESEARCH.md. Planning checks passed: all relative document links resolve (including the existing repository LICENSE), all 25 issue records exist with resolved dependencies, research metadata parses as JSON, and Markdown code fences/UTF-8 files are valid. Application tests are not applicable to this documentation-only change. Store the resulting commit receipt in the conversation; do not claim runtime validation.

## Issue #3 verification

Implementation-environment checks passed: four portable Rust domain tests; seven Node contract/real-HTTP/checkout-regression tests; generated-contract drift check; TypeScript typecheck; production Vite build; lint → build → lint; portable rustfmt/clippy. HTTP smoke tests exercise actual Rust-served synthetic JSON/assets, exact Host/Origin, traversal and action refusal. Tauri CLI project discovery succeeded; the native environment reports missing Linux WebKit/GTK. Parent independent Linux browser review passed using Playwright plus a temporary tooling-only Chromium: all nine scenario selections, persistent SIM badge, valid zero/false, absent modules, stale transition, no page errors, no nonlocal page requests (14 requests) and no horizontal overflow at 390px; 1280px/390px screenshots were visually checked. This is browser-level evidence, not full-process tracing. Windows compile/runtime, game focus, hardware and full packaged-process egress trace are not claimed. Windows CLI compilation and the repository browser suite are configured in CI but remain unverified until their actual run is observed. Root LICENSE is unchanged.

The simulator contains no game/peer/provider connectors and bundles no external runtime assets. That source-level boundary and HTTP tests are not a full syscall egress audit; ptrace-based tracing is unavailable in this environment, and #4/#25 retain the runtime privacy acceptance.

### PR #27 CI correction

Initial CI run `50661833813` failed before Windows native compilation because generated-contract byte comparisons encountered checkout line-ending drift. The Linux portable steps passed, but its browser setup failed when `ubuntu-latest` moved to unsupported Ubuntu 26.04 for the pinned Playwright version. The correction pins Ubuntu 24.04 and Windows 2022, enforces LF for project text while preserving exact upstream license bytes, and makes generator LF formatting explicit. A regression exercises a Git checkout with `core.autocrlf=true`, runs the actual generator check, then verifies semantic edits and forced CRLF output still fail. The corrected hosted Windows/browser jobs require a fresh observed CI run; no success is inferred from these configuration changes.
