# Windows overlay validation — issue #6

**Native Windows runtime, game focus, physical touch/multi-monitor behavior and all performance measurements: NOT RUN.** Hosted Windows compilation is a separate check. Do not mark issue #6 accepted or choose a final shell on browser/model tests. [ADR-0003](decisions/ADR-0003-windows-overlay-experiment.md) records the finite implementation and known timing limits.

## Build and safe test setup

Provision the documented [development prerequisites](DEVELOPMENT.md), then build the exact reviewed commit with `npm ci --ignore-scripts --no-audit --no-fund`, `npm run build` and `npm run desktop:build`. Run as the signed-in non-admin user on Windows 11 x64. Use synthetic fixtures and a disposable test profile. Record commit/tree, executable SHA256, Windows build, WebView2 version, CPU/RAM/GPU/driver, monitor models, resolution/scaling/relative positions, refresh rates and game build/settings. Keep raw screenshots/traces local if they include player information.

The ordinary controller launches first. Expand **Windows overlay experiment**. The 460×320 logical-pixel overlay starts hidden; no shortcut is registered. Use its buttons/tray to show passive, interact, deliberately enter text, hide or restore. Pointer and Text target a 30s lease during responsive operation. Text also ends on actual focus loss. Ctrl+Shift+F11 becomes active only after **Enable** succeeds. Restore resets to the primary display. Closing the controller quits. Browser `/#overlay-preview` is a labeled visual preview, never proof of native behavior. Animated test bar is opt-in and respects reduced motion.

Complete the following matrix on the packaged executable. Record one verdict/evidence reference per row at the exact build; every row is currently **NOT RUN**.

| Case | Required observation |
|---|---|
| Launch/idle/quit | Controller usable, overlay hidden, no startup hotkey, no extra visible windows; tray exists or clear unavailable state. No orphan application processes after normal quit. |
| Passive over windowed and borderless game | Zero pointer interception, no focus change or keyboard capture, expected transparency/z-order. Verify aim/camera, movement, menus and another normal foreground app. |
| Pointer interaction and 30s lease | Deliberate activation permits clicks/drag without keyboard capture; after responsive lease expiry overlay hides. Repeat under a busy normal action queue. Do not infer a hard deadline under OS hangs. |
| Explicit Text and exit | Only deliberate Text focuses typing field; ordinary game typing is unaffected outside it. Finish/Escape/focus loss hide it. A new text lease is empty, including hide→text faster than renderer polling. No notes persist after quit. |
| Mode/blur race | Switch Text→Text and Text→Pointer repeatedly; delayed blur from hiding the old mode does not close a newly focused mode. True external focus loss ends Text. |
| Native partial failure/slow UI | Exercise failure/timeout with a controlled test harness/debugger on the synthetic build. Failed effects attempt hide/nonfocusable/clickthrough plus safe controller recovery. A 3s IPC timeout may not cancel an in-flight OS effect; record late effects, uncertain state and tray/quit recovery. |
| Hide/restore/priority | Hide All only when tray is ready. Restore from tray and enabled shortcut works even with a saturated normal queue and invalidates older queued activations. Latest emergency wins; no unacknowledged old command reopens the overlay later. |
| Tray/shortcut failure and collisions | Reserve Ctrl+Shift+F11 in another test process, attempt enable, observe unavailable/conflict and working tray. Disable and re-enable, then quit/relaunch to verify no retained registration. Simulate tray/plugin/overlay setup failure: ordinary controller remains usable and can quit. |
| Minimize/restore | Minimize controller for >5s: no automatic unminimize/reposition/focus theft. Explicit tray restore unminimizes first and returns reachable controls. |
| Mixed DPI/monitors | Test 100/125/150/200 percent, left/above-primary negative coordinates, drag across monitors and change scaling. Measure actual outer bounds, readable text and controls. Mode transitions intentionally reset overlay placement. |
| Monitor removal/docking | Remove active display, change primary, sleep/resume, reconnect and rotate a display. Within responsive geometry polling, visible windows recover to the primary work area without requesting game focus. Hidden/minimized windows recover on explicit restore. |
| Small work area/touch | Test a work area below preferred 390×600 minimum, taskbar on each edge, keyboard-only controller and touch. Bounds remain reachable; document any clipping at physically tiny sizes. Verify drag/Finish controls and platform-specific touch capture. |
| Exclusive fullscreen | Clearly unsupported; toggle game modes and recover using ordinary taskbar/tray. Do not require an ordinary overlay to appear above an exclusive swap chain. |
| Renderer/resources/privacy | Deny remote navigation/new windows/media, try unknown DTOs/sources/generic window/shortcut calls, confirm no action. Run the full [process-tree network matrix](POLICY_VALIDATION.md), including helper/DNS/IPv6 coverage; CSP/browser requests alone are insufficient. |
| Crash/stall/relaunch | Kill renderer/close WebView, stall native UI, crash/relaunch and sleep/resume. Observe residual input capture, recovery and orphan processes. Startup returns hidden/static/off without restoring a stale interaction. |

## Performance protocol and result template

All numbers below remain absent until measured. Use a named repeatable game scene or offline training setup, identical settings, fixed route/camera and thermal conditions. Provision tooling before offline tests. Record VSync/frame-cap/VRR/overlay/capture settings. Do not collect gameplay screenshots or trace payloads for upload.

Run at least three paired baseline/app trials per configuration, alternating order. Warm up 120s, sample 120s, and record the exact sampling/tool version; document loading/streaming outliers rather than silently removing them. Configurations: app absent, controller minimized with overlay hidden, static passive overlay, animated bar, pointer/Text interaction, visible controller, mixed-DPI secondary display. Disable reduced motion only for the explicit animation trial and record it. Match game input/scene across trials.

Use an established frame-time tool on the test PC to record median/p95/p99 frame time and median FPS. Measure application host plus every WebView/renderer/helper separately and aggregated: CPU percent (state normalization/core count), working set/private bytes, GPU engine percent and GPU memory, startup time and active/hidden rendering. Also record game CPU/GPU and scene variance. A simple process-name sample that omits helpers is incomplete. Repeat after warm/cold launch and an hour of mode/monitor churn to identify retained resources.

| Result field | Current value |
|---|---|
| Exact commit/tree/executable hash | NOT RUN |
| Hardware/OS/WebView2/driver/game build | NOT RUN |
| Scene, settings, duration, tool, repetition | NOT RUN |
| Baseline median/p95/p99 frame time and FPS | NOT RUN |
| Each app configuration's values and paired deltas | NOT RUN |
| Host/helper/aggregate CPU/RAM/GPU and startup | NOT RUN |
| Focus/recovery/privacy row verdicts | NOT RUN |
| Reviewer and shell decision | PENDING |

Report paired relative FPS change `(appMedianFPS / baselineMedianFPS - 1) * 100` and frame-time changes, with variability. The architecture's under 3 percent median FPS regression is a provisional target, not an achieved result. Keep raw traces local; commit only a redacted evidence summary if it contains no player data. A failing focus/recovery/privacy row blocks acceptance regardless of speed. Use the evidence to retain Tauri or select a documented fallback before broad cockpit/layout development.
