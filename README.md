# SC MFD

A local-first Star Citizen cockpit companion: a compact game overlay, tactile multi-function displays on local devices, and a planning workspace. Windows is the first host platform. Tablets, phones, spare monitors and physical panels are clients of the player's PC.

**Status: original offline simulator with partial permissions/egress boundaries and a Windows overlay experiment, 22 December 2026. External services remain unavailable. PR #31's hosted portable/browser checks and native Windows compilation passed. Packaged Windows privacy/runtime, game and device acceptance remain pending.**

For a downloadable Windows test application, see [Releases](https://github.com/cmcintosh/sc-mfd/releases) and the [beginner preview test steps](docs/TESTING_PREVIEW.md). The published [alpha.1 Windows executable ZIP](https://github.com/cmcintosh/sc-mfd/releases/download/v0.1.0-alpha.1/sc-mfd-v0.1.0-alpha.1-windows-x64.zip) tests the overlay. The next alpha.2 adds private manual contacts/standings; its manifest alone does not mean it is published. Choose the portable `windows-x64.zip` asset from the actual release. It requires a separately installed WebView2 runtime; no development tools are needed. Release availability is determined by the actual release page, not by a workflow or this README.

Start locally: `npm ci --ignore-scripts --no-audit --no-fund`, `npm run build`, then `npm run sim`. Requires Node 24/npm 11 and Rust 1.100.1. Open `http://127.0.0.1:47831`. See [development instructions](docs/DEVELOPMENT.md) for commands, scenarios, desktop entry and limits.

## Start here

- [Development and simulator](docs/DEVELOPMENT.md), [dependency provenance](docs/DEPENDENCIES.md) and [third-party notices](THIRD_PARTY_NOTICES.md).

- [Product plan](docs/PRODUCT_PLAN.md): experience, feature scope and priorities.
- [Overlay research](docs/RESEARCH.md): all twelve requested tools, sources and data-flow findings.
- [Official API capability review](docs/API_CAPABILITY_REVIEW.md): pinned sources, version mismatch, permitted-use and distribution gates from issue #2.
- [Architecture](docs/ARCHITECTURE.md) and [protocol contracts](docs/PROTOCOLS.md).
- [Privacy and networking](docs/PRIVACY_AND_NETWORKING.md): permissions, P2P, voice and Discord. [Implemented policy scope](docs/decisions/ADR-0002-finite-policy-foundation.md) and [pending trace/deny validation](docs/POLICY_VALIDATION.md) distinguish the current foundation from full privacy acceptance.
- [Interface specification](docs/UX_SPEC.md): original cockpit styling and device behavior. [Windows overlay experiment and pending matrix](docs/OVERLAY_VALIDATION.md) records the shell gate.
- [Roadmap and issue index](docs/ROADMAP.md).
- [Local coding-agent handoff](docs/AGENT_HANDOFF.md): copyable starting prompt and review process.
- [Project status](docs/STATUS.md): decisions, blockers and evidence.

The repository's existing GPL v3 license is retained. Upstream code, assets and the CIG SDK have their own terms; see the research and compatibility gate before importing anything.

## Product rules

The core works without an account or an internet connection. Game telemetry, logs, screenshots and derived personal game state remain on the PC and explicitly paired local peripherals. Optional public-data downloads, approved peers and trusted infrastructure each require separate permission. There is no developer-operated backend dependency, analytics or automatic crash upload.

P2P voice and player-authored trade messages are planned. Automatic proximity voice, cross-player telemetry and a global marketplace are **not available features**. They have documented technical and permission gates. Discord is an optional centralized integration and is never represented as P2P.

Unofficial fan project, independent of and not endorsed or supported by Cloud Imperium Games or Roberts Space Industries.
