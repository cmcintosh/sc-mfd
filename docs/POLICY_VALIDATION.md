# Policy validation and outstanding release evidence

Issue #4 is a partial foundation. **Packaged Windows process-tree egress tracing and deny-network acceptance: NOT RUN.** Issue #25 owns repeatable release evidence; #4 must remain open until its required runtime evidence is reviewed. The Linux implementation container prohibits ptrace and cannot run the Windows WebView build. Source checks, local socket tests and browser request lists do not replace that evidence.

## Checks available now

Run the normal commands in [development](DEVELOPMENT.md), including `cargo test --workspace --locked`, `npm test` and `npm run test:browser`. The policy tests cover conservative source classification, derived sensitivity, blocked secret serialization, cross-policy/scoped/expired consent, every unavailable transport after consent, request method/destination/body/redirect refusal, bounded redacted decisions, altered source metadata, real test-only socket closure, callback failure isolation, reentrant expiry, repeated revoke/regrant and scheduler teardown. HTTP tests exercise the actual snapshot/refused mutation endpoints and continued local fixtures after denial. Browser checks verify unavailable status and only local page requests. These are application-level results only.

## Windows trace and deny harness (NOT RUN)

Use a clean disposable Windows 11 VM and synthetic scenarios only. Complete all dependency/toolchain downloads before disconnect/deny tests. Save evidence outside Git. WFP traces may include unrelated machine metadata even with packet payload capture disabled; do not use a personal workstation or upload raw traces.

Build the exact commit with `npm ci --ignore-scripts --no-audit --no-fund` and `npm run desktop:build`. Record commit, OS build, WebView2 version, compiler, application hash and build output. Inspect a first launch's full process tree to find the exact application and all WebView2/renderer/worker executable paths. Add any newly spawned executables in subsequent runs; an omitted process invalidates coverage. Check no previous WFP capture is running before using the harness. A Windows CI parser-only step is configured using PowerShell `Parser::ParseFile`; its result for this revision is pending. It never executes the harness or changes the firewall. The harness itself has not been runtime validated on Windows.

The harness uses Microsoft's [WFP capture commands](https://learn.microsoft.com/windows-server/administration/windows-commands/netsh-wfp) and [per-program firewall rules](https://learn.microsoft.com/powershell/module/netsecurity/new-netfirewallrule). In an elevated PowerShell terminal in that VM, review the plan first, then run once in observation mode and once with `-Deny` using new evidence directories:

```powershell
$programs = @('C:\test\sc-mfd-desktop.exe', 'C:\exact\path\msedgewebview2.exe')
.\tools\trace-windows-policy.ps1 -Application $programs[0] -ProgramPaths $programs -EvidenceDirectory C:\evidence\plan
.\tools\trace-windows-policy.ps1 -Application $programs[0] -ProgramPaths $programs -EvidenceDirectory C:\evidence\observe -Execute
.\tools\trace-windows-policy.ps1 -Application $programs[0] -ProgramPaths $programs -EvidenceDirectory C:\evidence\deny -Execute -Deny
```

Paths are examples; use the exact built executable and resolved WebView2 paths. The script starts WFP metadata tracing, optionally blocks outbound traffic for the supplied programs, launches the app for 90 seconds and removes only its named rules in `finally`. It writes `NOT_EVALUATED`, never a pass. Inspect return codes, capture health/lost events, child processes and firewall cleanup. If interrupted forcibly, remove only the recorded `SC-MFD-policy-<run>-<index>` rules, stop that capture and restore the VM snapshot. The script does not automatically kill descendants or prove complete DNS/system-service attribution. Capture startup failure, dropped trace events, residual rules, unexpected children, or unattributed brokered traffic make the run inconclusive.

| Case | Required observation before acceptance |
|---|---|
| Cold start, idle, all fixtures, privacy view, repeated launch/exit | Normal view remains usable; no app-initiated nonlocal connection, DNS query, update/analytics/asset fetch or unexpected listener. Confirm IPv4, IPv6, UDP and TCP coverage. |
| Deny network and physically disconnected VM adapter | All fixture functions still work, no repeated network retry, credential prompt or UI hang. Only documented local IPC/loopback is allowed. Record cold and warm cache runs. |
| Host and renderer API denial | Repeat HTTP mutation/Host/Origin tests; try unavailable native command names and confirm refusal; no grant is created. Test WebView navigation, child/worker creation and browser media/WebRTC entry points against the actual release threat model. CSP alone is insufficient evidence. |
| DNS/service/process attribution | Correlate full process tree and Windows DNS/broker service activity; explain every nonlocal event. Validate the capture with a separate synthetic canary executable, then exclude it from the app verdict. No test canary/payload content in the app ledger. |
| Stop sharing, expiry, crash, sleep/resume, disconnect/reconnect | Current build has no external session to revoke. Record as unavailable; only the test socket mechanism is exercised. Future transport release must prove actual sockets/audio/queued callbacks close, no reconnect without renewed approval, and no post-revocation data. |
| Future provider/peer/voice/update capability | Keep unavailable until selected implementation has request/response DTO bounds, TLS/DNS/redirect tests, complete process tracing, cancellation races, explicit opt-in and trusted infrastructure controls. Repeat the full matrix per capability. |

Review a redacted summary containing hashes, coverage and counts of classified local/nonlocal events, zero unexpected destinations, offline UI observations, denial/recovery results and remaining gaps. Keep raw traces local. A reviewer must sign the verdict explicitly; a successful script or CI build is not approval. Record actual tested commit/run in STATUS and the issue. Current #4 partial scope leaves transport-specific rows for their owning issues and keeps the full packaged privacy gate open.
