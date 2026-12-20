# Working agreements for coding agents

Read README.md, docs/AGENT_HANDOFF.md, docs/STATUS.md, the relevant issue and its dependencies before editing. The repository now contains an original offline simulator and a partial policy foundation; see STATUS for the implemented scope and pending runtime gates. Do not claim a command or application exists until you implement and execute it.

## Scope and workflow

1. Work on one issue per branch and PR, unless a small inseparable prerequisite is explicitly recorded. Use `feat/<issue>-<topic>` or `docs/<issue>-<topic>`.
2. Check the current issue and repo state; never overwrite another agent's work. Implement the smallest useful vertical slice satisfying the acceptance criteria.
3. Keep docs/STATUS.md current with implemented behavior, checks actually run, limitations and the next issue. Record substantive decisions in docs/decisions/ADR-XXXX-<topic>.md. Do not fabricate hardware or live-game results.
4. Use synthetic fixtures in Git. Keep telemetry passphrases, paired-device credentials, raw logs, recordings, screenshots with player information and user settings out of Git and GitHub comments.
5. Link the issue in the PR. Report test commands/results, the exact tested commit, visible UX evidence for UI changes, data flows added, and what still needs Windows/game/device validation. A green build alone does not prove acceptance.

## Hard product constraints

- Offline core, no account, no analytics or automatic upload. No remote scripts, fonts, assets or embedded third-party websites in privileged views.
- Keep the game connection on loopback. Never forward the game's passphrase or raw API to a tablet, plugin, peer, model service or Discord.
- Personal telemetry and derived state are local-only; CIG's current transfer restrictions apply even to encrypted P2P. Do not substitute log-derived or OCR-derived state to evade that constraint.
- Every game command requires a deliberate user action, current capability and server-side validation. Telemetry updates, timers, OCR and AI must never execute gameplay actions autonomously. No hidden-data access, process injection or memory reading.
- Unsupported or stale readings display as unavailable/stale; zero is a valid value. Simulator and replay modes never issue real actions.
- LAN access is off until enabled. Pairing grants explicit read/control scopes. Check Host, Origin, authentication, expiry, replay and rate limits on the host, not only the UI.
- All nonlocal network paths, including DNS, redirects, native sockets, WebRTC/STUN/TURN, browser fetch and model downloads, are governed by the approved policy. Tauri capabilities alone are not a network firewall.
- Use established security libraries and protocols. Do not invent cryptography.
- Upstream tools are references. Do not copy AuxHUD/Spooner code or artwork, Subliminal skins, CIG icons/models or other restricted material. Resolve source/license compatibility before reuse; preserve the existing repository license.

## Verification

Prefer meaningful contract, integration, failure and adversarial-boundary tests over tests that mirror implementation. Implement and document project verification commands in the scaffold issue. Test offline operation and outbound connections on the packaged Windows application, not only source tests. Keep physical-device and live-game acceptance visibly pending until actually performed.

The project manager may delegate original GUI asset concepts when needed. Asset generation must use synthetic content, original branding and an asset provenance manifest; it must not send player data to an image service. Decorative assets never contain functional labels, controls or readings.
