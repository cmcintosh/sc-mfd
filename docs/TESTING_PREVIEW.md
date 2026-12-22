# Test the Windows preview

This is an unsigned, experimental **SIM ONLY** preview for Windows 11 x64. It uses original synthetic scenarios, not your game or player data. Live Star Citizen telemetry/actions, tablet pairing, trading, voice and Discord are not implemented. Alpha.2 adds manually entered private contacts/standings stored on this PC; those records are separate from synthetic instruments. Keep real game/player logs, credentials and recordings out of reports.

## Download and open

1. Open the project's [Releases](https://github.com/cmcintosh/sc-mfd/releases) and choose the preview. Download `sc-mfd-v0.1.0-alpha.2-windows-x64.zip`, `build-info.json` and `SHA256SUMS.txt`. The separate `source.zip` is for source review/building; you do not need it to run the application. A workflow or source-code ZIP is not the application download.
2. In PowerShell, run `Get-FileHash .\sc-mfd-v0.1.0-alpha.2-windows-x64.zip -Algorithm SHA256`. Compare the full hash to the matching line in `SHA256SUMS.txt`. These checksums detect mismatched/corrupted files; they are not a code-signing certificate or independent authentication.
3. Windows must already have the [Microsoft Edge WebView2 Evergreen Runtime](https://developer.microsoft.com/en-us/microsoft-edge/webview2/#download). Many Windows installations already do. If missing, obtain it yourself from Microsoft; Microsoft's standalone installer supports provisioning before going offline. SC MFD does not download or install runtimes. If Windows specifically reports missing VCRUNTIME/MSVCP DLLs, obtain the [Microsoft Visual C++ 2015–2022 x64 runtime](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist) from Microsoft; never download individual DLLs from third-party sites.
4. Right-click the portable ZIP, choose **Extract All**, and open the extracted `SC-MFD-v0.1.0-alpha.2-windows-x64` folder. Start **SC-MFD.exe** as your normal user. No Node, Rust, build tools, installer or administrator permission is needed for SC MFD. Keep the accompanying licenses and instructions with the application. An unsigned prerelease may be blocked by Windows or organizational policy; do not disable security controls to run it.
5. Begin with the game closed and networking disconnected. This desktop build uses local IPC with bundled assets and does not start the separate browser HTTP host. A clean launch should show a normal controller window, a persistent **SIM** badge and scenario controls. The small overlay starts hidden. There is no automatic updater, login, analytics or upload feature.

## First test: about ten minutes

These are manual checks to perform on your computer, not results already achieved by the project. Leave unsupported observations as **NOT RUN**. If a native operation fails, record the visible result and use the controller/tray to recover.

1. Explore **menu, on-foot, EVA, flight, mining, quantum, death, stale and reconnect**. Press **Next frame** where available. Flight must retain valid zero speed/altitude; a later frame shows false gear. Quantum's unavailable altitude must not become zero. Stale should mark frozen readings; reconnect should clear old session modules before new frames. No scenario should expose working game actions.
2. Expand **Windows overlay experiment**. Choose **Show passive**. The 460×320 overlay should display synthetic instruments and remain visible; try clicking an ordinary application behind it. Record whether pointer input passes through and whether focus stays where expected. Passive mode has no 30-second interaction deadline.
3. Choose **Interact**. Check its visible controls, pointer interaction and focus behavior. Pointer mode should not deliberately request keyboard focus. Let one interaction expire: the overlay should hide after approximately 30 seconds while the application is responsive. A stalled native process can delay this; no independent OS watchdog is claimed. Reopen Interact and choose **Finish** to hide immediately.
4. Choose **Text**, type a harmless synthetic phrase, then **Finish**. Text deliberately takes focus and also has a 30-second interaction lease. Reopen it and verify the temporary text cleared. Do not type credentials or player information.
5. Try static and optional animated content. Enable your Windows reduced-motion preference if useful and note behavior. Compare legibility and responsiveness; measured frame-time/performance acceptance needs the linked matrix.
6. Test **Hide All** only when the tray is visible. Use tray **Restore controller** to return the controller and reset windows to the primary work area. Test recovery from a moved/offscreen position if you can do so safely. Hide All should be unavailable without a functioning tray.
7. Optionally enable **Ctrl+Shift+F11** and test recovery, then disable it. Registration conflicts must produce a visible failure while tray recovery remains available. The shortcut is off by default. F12 is not used.
8. After desktop recovery works, you may try the same passive/focus checks over Star Citizen in **borderless/windowed mode**. No game connection is needed. Exclusive fullscreen is unsupported for this experiment. Record game version, display arrangement, scaling and the specific mode used. Do not infer anti-cheat compatibility or approval from a successful launch.
9. Choose tray **Quit SC MFD**, or close the controller. Confirm the controller, overlay and tray icon disappear. Restart once while offline. Remove the extracted folder to remove the portable application. Your alpha.2 contact database remains in local application data; see CONTACTS_STORAGE.md before managing that private data. Windows/WebView2 can maintain OS-managed cache data independently.

For complete focus, keyboard, touch, monitor/DPI and performance cases use [OVERLAY_VALIDATION.md](https://github.com/cmcintosh/sc-mfd/blob/main/docs/OVERLAY_VALIDATION.md), also included in the ZIP. The separate [POLICY_VALIDATION.md](https://github.com/cmcintosh/sc-mfd/blob/main/docs/POLICY_VALIDATION.md) describes full-process egress tracing. The first test is not a replacement for that trace. Neither matrix is marked passed by the release build.

## Report results in issue #6

Copy this template to [issue #6](https://github.com/cmcintosh/sc-mfd/issues/6). Report only synthetic/redacted observations. Do not attach raw game logs, settings, network captures, account identifiers or screenshots containing player information.

```text
Release version:
Portable ZIP SHA-256:
Build commit (build-info.json):
Windows version/build:
WebView2 version:
GPU and driver version:
Monitor count/resolutions/scaling (DPI):
Case(s) tested and mode (desktop/borderless/windowed):
Expected result:
Actual result (PASS / FAIL / NOT RUN):
Recovery used, if any:
Performance notes or measured values, if collected:
Full-process privacy trace: NOT RUN / separately reviewed evidence
```

The source and release metadata retain app version `0.1.0`; the separate preview label identifies this test distribution. `build-info.json` identifies the exact commit/tree, target, tool versions, executable hash and ZIP hashes. Publishing a build proves compile/package checks; Windows focus/game/touch/DPI/performance and full-process egress require actual reports.

## Alpha.2 private contacts test

These steps apply only when the alpha.2 executable is actually published. Alpha.1 does not contain contacts. Open **Private contacts** in the normal controller (browser and overlay contact access are unavailable). Add synthetic handles and notes, choose Friendly/Neutral/Hostile, edit and delete a record. Restart offline and verify saved records remain. Add a second record with the same handle; check the duplicate warning and separate local IDs. Rename one and verify the other remains unchanged. Search/filter, and distinguish a contact explicitly Neutral from an Unlisted exact handle. A standing filter must not turn a hidden contact into Unlisted.

A stale revision or failed write must retain your draft; Retry refreshes saved records without saving that draft automatically. Read [CONTACTS_STORAGE.md](https://github.com/cmcintosh/sc-mfd/blob/main/docs/CONTACTS_STORAGE.md) for limits and non-destructive recovery. No contact is identity-verified, shared, notified or automatically matched to a game player. Report only synthetic/redacted results in issue #32. Actual Windows native persistence and IPC tests remain pending user reports.
