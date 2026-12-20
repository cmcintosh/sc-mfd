# SC MFD

A local-first Star Citizen cockpit companion: a compact game overlay, tactile multi-function displays on local devices, and a planning workspace. Windows is the first host platform. Tablets, phones, spare monitors and physical panels are clients of the player's PC.

**Status: planning baseline, 20 December 2026. No application has been implemented or tested yet.**

## Start here

- [Product plan](docs/PRODUCT_PLAN.md): experience, feature scope and priorities.
- [Overlay research](docs/RESEARCH.md): all twelve requested tools, sources and data-flow findings.
- [Official API capability review](docs/API_CAPABILITY_REVIEW.md): pinned sources, version mismatch, permitted-use and distribution gates from issue #2.
- [Architecture](docs/ARCHITECTURE.md) and [protocol contracts](docs/PROTOCOLS.md).
- [Privacy and networking](docs/PRIVACY_AND_NETWORKING.md): permissions, P2P, voice and Discord.
- [Interface specification](docs/UX_SPEC.md): original cockpit styling and device behavior.
- [Roadmap and issue index](docs/ROADMAP.md).
- [Local coding-agent handoff](docs/AGENT_HANDOFF.md): copyable starting prompt and review process.
- [Project status](docs/STATUS.md): decisions, blockers and evidence.

The repository's existing GPL v3 license is retained. Upstream code, assets and the CIG SDK have their own terms; see the research and compatibility gate before importing anything.

## Product rules

The core works without an account or an internet connection. Game telemetry, logs, screenshots and derived personal game state remain on the PC and explicitly paired local peripherals. Optional public-data downloads, approved peers and trusted infrastructure each require separate permission. There is no developer-operated backend dependency, analytics or automatic crash upload.

P2P voice and player-authored trade messages are planned. Automatic proximity voice, cross-player telemetry and a global marketplace are **not available features**. They have documented technical and permission gates. Discord is an optional centralized integration and is never represented as P2P.

Unofficial fan project, independent of and not endorsed or supported by Cloud Imperium Games or Roberts Space Industries.
