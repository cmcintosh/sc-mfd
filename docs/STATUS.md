# Project status

Last updated: 21 December 2026.

## Current state

Planning baseline prepared from all twelve requested overlay/tool references, the official telemetry/plugin sources, UEX documentation and primary WebRTC/Discord/Tauri documentation. Selected code paths were inspected; no reviewed executable, game, audio session or physical device was run. The repository originally contained LICENSE only. That GPL v3 license is preserved.

The implementation tracker is [#1](https://github.com/cmcintosh/sc-mfd/issues/1), with the original #2–#25 backlog and the separately tracked [cold-start blocker #29](https://github.com/cmcintosh/sc-mfd/issues/29), dependencies and acceptance criteria. Issue #2's finite primary-source investigation is documented in the [capability review](API_CAPABILITY_REVIEW.md), [provenance record](evidence/official-api-2026-12-20.json) and [ADR-0001](decisions/ADR-0001-official-api-and-distribution-gates.md). Issue #3 adds an original synthetic-only Rust host/domain, shared React/TypeScript browser view, Windows Tauri shell entry, generated project contracts, nine scenario fixtures and CI. No live game adapter, account, LAN pairing or real action dispatcher exists. See [development](DEVELOPMENT.md) and [dependencies](DEPENDENCIES.md).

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

The #29 transport correction merged in PR #30 and is incorporated into the #6 Windows shell branch. Finish the scoped overlay review/CI, then run its named Windows/game/performance matrix before broad cockpit/layout work. The finite #4 foundation merged in PR #28; its packaged privacy evidence stays open. The original scaffold does not clear any CIG artifact/live integration gate. Hardware-specific claims remain pending actual device testing.

## Issue #2 verification

Fresh primary-source reads pinned both official repositories and matching proto blob IDs. The SDK release's annotated tag was resolved to its commit; its reported archive digest was recorded but the archive was not downloaded or verified. The root LICENSE blob remains `f288702d2fa16d3cdf0035b15a9fcbc552cd88e7`. Local relative-link/JSON/code-fence and whitespace checks are the applicable validation for this documentation change. No runtime, packaged-network, Windows, game or device result is implied.

## Planning verification

Source review scope, unresolved URL access and evidence limitations are recorded in RESEARCH.md. Planning checks passed: all relative document links resolve (including the existing repository LICENSE), all 25 issue records exist with resolved dependencies, research metadata parses as JSON, and Markdown code fences/UTF-8 files are valid. Application tests are not applicable to this documentation-only change. Store the resulting commit receipt in the conversation; do not claim runtime validation.

## Issue #3 verification

Implementation-environment checks passed: four portable Rust domain tests; seven Node contract/real-HTTP/checkout-regression tests; generated-contract drift check; TypeScript typecheck; production Vite build; lint → build → lint; portable rustfmt/clippy. HTTP smoke tests exercise actual Rust-served synthetic JSON/assets, exact Host/Origin, traversal and action refusal. Tauri CLI project discovery succeeded; the native environment reports missing Linux WebKit/GTK. Parent independent Linux browser review passed using Playwright plus a temporary tooling-only Chromium: all nine scenario selections, persistent SIM badge, valid zero/false, absent modules, stale transition, no page errors, no nonlocal page requests (14 requests) and no horizontal overflow at 390px; 1280px/390px screenshots were visually checked. This is browser-level evidence, not full-process tracing. The corrected hosted run [50662297552](https://github.com/cmcintosh/sc-mfd/actions/runs/50662297552) succeeded for Linux simulator/browser checks and actual Windows desktop CLI compilation. Native Windows runtime, game focus, hardware and full packaged-process egress trace remain unrun. Root LICENSE is unchanged.

The simulator contains no game/peer/provider connectors and bundles no external runtime assets. That source-level boundary and HTTP tests are not a full syscall egress audit; ptrace-based tracing is unavailable in this environment, and #4/#25 retain the runtime privacy acceptance.

### PR #27 CI correction

Initial CI run `50661833813` failed before Windows native compilation because generated-contract byte comparisons encountered checkout line-ending drift. The Linux portable steps passed, but its browser setup failed when `ubuntu-latest` moved to unsupported Ubuntu 26.04 for the pinned Playwright version. The correction pins Ubuntu 24.04 and Windows 2022, enforces LF for project text while preserving exact upstream license bytes, and makes generator LF formatting explicit. A regression exercises a Git checkout with `core.autocrlf=true`, runs the actual generator check, then verifies semantic edits and forced CRLF output still fail. The corrected hosted run [50662297552](https://github.com/cmcintosh/sc-mfd/actions/runs/50662297552) was observed successful for both Linux browser and Windows desktop CLI compilation; runtime focus/hardware/privacy claims remain pending.

## Issue #4 partial foundation

The original `sc-mfd-policy` crate is linked into both host and desktop. It validates the synthetic source metadata at current frame APIs, offers conservative opaque classifications with monotone derived sensitivity and a bounded manual-note peer DTO, keeps seven independent expiring consent categories, and refuses all unavailable transports even after consent. There is no external transport, grant-mutation endpoint, arbitrary proxy or new external data flow. A strict generated read-only snapshot drives an original connections/privacy panel. Its memory-only 64-event ledger carries only static decision metadata; active **external** connections are zero. See [ADR-0002](decisions/ADR-0002-finite-policy-foundation.md).

Implementation checks passed: 11 Rust tests (four domain, seven policy); eight Node contract/real-HTTP/generator regression tests; two Playwright browser tests using temporary tooling-only Chromium; privacy-panel screenshots visually checked at 1280px and 390px without clipping; typecheck, generated drift, production build, formatting and portable clippy. Cancellation tests use a real test-only loopback TCP socket and synthetic cleanup hooks; reentrant expiry, failed-first cleanup, 1000 revoke/regrant churn and scheduler teardown are covered. Shipped external transports and resource registration remain unavailable. The desktop lockfile was updated for the original path crate; local native check cannot proceed because native dependencies are unavailable offline. Hosted run [50664456214](https://github.com/cmcintosh/sc-mfd/actions/runs/50664456214) subsequently passed the Linux simulator/browser job, Windows desktop compilation and parser-only PowerShell harness validation for PR #28. Harness runtime and later revisions remain separate evidence.

**Issue #4 must remain open:** packaged Windows process-tree egress trace/deny acceptance is NOT RUN. CSP is not a complete native/WebRTC firewall. [Validation procedure and VM harness](POLICY_VALIDATION.md) specify the remaining #4/#25 evidence; the Windows script itself has not been executed here. No full privacy acceptance, game focus, live API or device claim is made.

## Issue #29 cold-start correction

Before this independent correction, issue #6's browser investigation reproduced the unchanged five-second initial-frame assertion failure in 5/10 fresh host/browser runs: assets and policy completed, while the first frame stayed pending. This corrected the earlier assumption that a successful unchanged rerun was enough to treat the stall as non-reproduced. No retry or timeout increase was added.

Raw TCP isolated the host scheduler: twelve preconnected sockets received identical frame GETs; pristine main starved one to eight sockets in 14/20 runs, while a new additional socket still received 200 in all twenty. A temporary, unshipped change to only tiny_http's queued-job/idle-worker accounting removed the starvation in 20/20 identical runs. The new committed burst regression failed against a separately built pristine-main binary at socket four. [ADR-0004](decisions/ADR-0004-bounded-loopback-http.md) records that evidence and the bounded server-only Hyper/Tokio replacement; no third-party fork is shipped.

The replacement preloads bounded regular build assets before listening, preserves the existing loopback/Host/Origin/policy/action/CSP checks, and gives connections/header parsing/capacity explicit limits. It adds no external data flow or new native-desktop dependency. Direct license texts and [graph/features/checksums](evidence/http-transport-2026-12-21.json) are recorded; final release/SBOM assembly remains open.

The fixed host passed 25/25 independent fresh host and portable-Chromium process runs of the original initial-frame browser test at the same five-second assertion, with no automatic retries. This is fresh-process evidence with provisioned/warm filesystem caches, not a reboot or Windows/game result. Failure-only synthetic-path diagnostics remain available for future regressions. A lifetime negative control continuously sent valid requests every 250ms: a temporary 300-second-lifetime build failed the 32.5-second test deadline, distinguishing retirement from idle expiry. The temporary proof sources/binaries and raw diagnostics stay under ignored validation scratch, outside the shipped implementation.

Final implementation checks passed: 11 portable Rust tests; 13 Node tests including six real-HTTP cases; both existing Playwright tests using temporary tooling-only Chromium; rustfmt/clippy; TypeScript and generated-contract checks; lint → build → lint; relative document links/JSON/fences and whitespace checks. The continuously active fixed-lifetime case closed at 30.050s; the temporary disabled-lifetime control failed at 32.555s as intended. [PR #30](https://github.com/cmcintosh/sc-mfd/pull/30) merged the reviewed fix as `a1a4cae102b9161d47c94d55cf254f339fc60577`. Hosted run [50785361671](https://github.com/cmcintosh/sc-mfd/actions/runs/50785361671) passed both jobs, including actual Windows portable-host HTTP tests before native desktop compilation. Parent independent validation also passed 11 Rust, 13 Node, two browser and ten fresh initial-load checks. These receipts precede the overlay revision. Packaged process-tree egress, native runtime/game/device and performance acceptance remain NOT RUN.

## Issue #6 partial shell experiment

The original portable `sc-mfd-overlay` model and fixed Windows adapter provide a hidden-on-startup 460×320 logical-pixel overlay, passive/pointer/explicit Text states, native interaction leases, optional fixed Ctrl+Shift+F11 recovery shortcut and a tray/controller recovery route. All readings remain synthetic; no gameplay or network path was added. Generic renderer window/shortcut permissions remain empty. An unavailable-native fallback and labeled visual preview retain a return route. See [ADR-0003](decisions/ADR-0003-windows-overlay-experiment.md), [runtime/performance matrix](OVERLAY_VALIDATION.md) and [dependency additions](evidence/overlay-dependencies.json).

The saved overlay implementation initially exposed the pre-existing frame starvation (5/10 fresh starts); diagnostics led to independent issue #29 and PR #30. That root cause is corrected in the merged Hyper/Tokio host, which this branch now includes. Failure-only synthetic-path request diagnostics remain in the first browser test without increasing the five-second deadline or adding retries. Combined branch checks passed: 17 portable Rust tests (4 domain, 6 overlay, 7 policy); 14 Node tests including all six real-HTTP cases; all seven Playwright cases with temporary tooling-only Chromium; both rustfmt checks; portable clippy; lint → build → lint; generated contracts and TypeScript checks; relative document links, evidence JSON, code fences and whitespace. The continuously active HTTP lifetime case closed at 30.044s and the complete Node suite took 33.37s. Five additional independent fresh host/browser invocations passed the original first-frame case at the unchanged five-second assertion with zero automatic retries. This is fresh-process evidence with provisioned/warm filesystem caches, not a reboot or Windows/game result. The 460×320 native-like text/control screenshot was regenerated by the passing browser test; it proves renderer bounds only. Exact final commit/tree and this overlay revision's hosted Windows compilation belong in the reviewed PR. No native Windows runtime is available in the implementation container.

**Keep #6 open.** Windows transparency, game input/focus, touch, multi-monitor/DPI/recovery, actual shortcut collisions and every CPU/RAM/GPU/frame-time measurement are NOT RUN. The native 2s queued-request TTL/30s lease are responsive-worker checks; a 3s IPC timeout does not cancel an already-running OS/Tauri effect. Delayed native effects and emergency recovery remain explicit runtime rows. Tauri is provisional; no fallback shell or completed platform/privacy verdict is claimed.
