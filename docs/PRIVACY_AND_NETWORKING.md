# Privacy, peer networking and voice

## Trust boundaries

The player trusts their own PC and explicitly paired local peripherals. A private IP address, paired friend's PC or Discord account is not by itself proof of trust. Device access and peer participation need explicit consent and revocation. No third-party service is required for local instruments or records.

| Flow | Default | Allowed content / disclosure |
|---|---|---|
| Game to hub | Configured locally | Local telemetry; never forwarded as raw API traffic. |
| Hub to paired LAN display | Disabled until pairing | Granted instrument fields; commands only with a separate control grant. Game secret stays on PC. |
| UEX/public reference download | Off | Approved broad public dataset requests and API credential; host sees connection metadata. No personal query context. |
| Release checks/downloads | Off; user can check manually | Version/request metadata only, selected release hosts; offline installation remains possible. |
| P2P invitations/messages | Off | Session identity, offers and messages composed for sharing, layout-only exports. Direct peers learn addresses. |
| P2P voice | Off; push-to-talk first | Audio to accepted participants, with normal connection metadata. No recording/transcription by us by default. |
| STUN/rendezvous/TURN | No preset public provider | Only user-configured trusted infrastructure, with its role clearly shown. Relays carry encrypted transport but still see metadata. |
| Discord | Off | Explicitly selected invitations/manual posts or Discord voice. Discord processes its normal service metadata. |
| Local AI | Off | Scoped local context; no remote models, fallback providers, background summaries or remote tools. |
| Reports/analytics | No analytics; reports local | Redacted bundle preview/export only; uploading requires a separate explicit destination/action. |

Local mode means zero nonlocal connections by this application and its child processes. It is not a claim that Windows, the game, a browser chosen by the user or other installed software never connects out. Packaging must audit WebView/runtime behavior and document any component that cannot meet this boundary.

## Enforce the policy

Classify data as `public_reference`, `user_authored_shareable`, `local_personal`, or `secret`. Telemetry/log/OCR records and anything derived from them are `local_personal`. A user toggle alone cannot reclassify CIG-restricted data as shareable. Peer messages use explicit allowlisted DTOs built from user-authored values, never serialization of application state. Free text can intentionally disclose what the author types; explain that recipient access cannot be undone.

External modules have no telemetry subscriptions. A host network broker validates endpoint, purpose, consent, request body and redirects. Renderer CSP/permissions block external resources; any native/WebRTC network stack needs its own policy path. Tauri IPC capabilities and `connect-src` do not by themselves govern every native socket or WebRTC packet. Test DNS, IPv4/IPv6, redirect destinations, STUN/TURN, auto-updaters, model downloads, error reporting, embedded assets and revoked grants using packaged-process network tracing and deny rules.

Consent names recipients, data, purpose and retention; it is separate by module and can be revoked immediately. Revocation closes live sockets and cancels pending work, not just the next refresh. The PC network page shows active connections, direct/relay mode, paired clients and recent redacted request categories. Never log credentials, SDP containing live addresses, raw screen captures or message/audio content by default.

## Local-device pairing

1. The PC user enables LAN service on a selected private interface. Keep the game API on loopback. Never silently enable router port mapping.
2. The PC creates a one-use invitation (short lifetime, for example two minutes), displays device-service origin and identity, and offers a QR.
3. Establish server identity over an authenticated channel before granting credentials. Browser HTTPS trust is a real onboarding constraint: a QR fingerprint alone cannot make a browser trust a self-signed site. Spike a documented certificate-trust flow on target devices. A native wrapper with standard certificate pinning is an alternative; do not ship silent HTTP fallback or a click-through TLS warning as the finished solution.
4. The new device names itself; the PC user grants read scopes and, separately, a limited control scope. A read-only cockpit remains useful.
5. Store revocable per-device credentials using established libraries. Exchange over HTTPS/WSS; use secure HttpOnly cookies where practical and Origin/Host/CSRF checks, not long-lived secrets in URLs. Clear bootstrap fragments after redemption; rate-limit failed pairing and expire the invitation server-side.
6. Reconnection requires current authentication, a full current snapshot and layout revision. Never replay pending commands after Wi-Fi loss. PC revocation ends subscriptions and action rights immediately.

Browser offline caching/service workers and wake lock depend on secure contexts and platform support. Present fallbacks honestly; do not promise iOS/Fire tablet behavior before testing. Pairing, trust, credential loss, PC reinstall and address changes require clear recovery flows.

## Peer topology

Start with invitation-only, small-group sessions. Users exchange a signed/identity-bound invitation out of band (copy/paste or a file), then exchange WebRTC negotiation messages through a chosen signaling transport. No developer-hosted short-code lookup, hidden bootstrap node, global DHT, mandatory registry or public presence broadcast. A friendly short name is not a discovery mechanism by itself.

The first implementation may use a participant-hosted coordinator for membership/signaling. This is a temporary, user-controlled role, not a global central database. Explain which participant currently hosts it. If the host disappears, v1 can end or pause the session with a reconnect/export invitation; host migration is later work, not assumed. State explicitly whether individual peer links remain alive or are closed. Chat is best-effort to online peers; do not promise offline delivery without an explicitly chosen store-and-forward participant.

Direct LAN/IPv6/port-forwarded paths can work with no public infrastructure. Many CGNAT/firewall combinations cannot. Optional configured STUN helps discover paths; optional trusted TURN relays encrypted traffic when direct paths fail. A self-hosted relay still costs bandwidth and has an operator. In strict direct-only mode, failure is an honest supported outcome. Do not silently choose Google STUN, a public TURN pool, UPnP or a hosted VPN. A user-configured private network can be an advanced option with its own trust disclosure.

Use established WebRTC DTLS/SRTP/data-channel security with mature libraries; authenticate invitations/identities using established signing libraries. Bind the expected peer identity to session negotiation so a modified invitation is not trusted. No custom encryption or novel security protocol. Test participant removal, late messages, replay, expired invites, abusive payloads and key/identity changes.

## Decentralized trade and coordination

Use user-authored, expiring offers exchanged within accepted sessions: seller identity, manually selected item, quantity, asking price, chosen meeting text, offer revision and expiry. Mark listings unverified. Cancellation/revision replaces the author's own prior offer; expiry bounds stale data. A buyer's local reservation is a request, not a guaranteed hold or purchase. Sellers can overcommit; app signatures do not prove inventory, identity in RSI or delivery.

Local block/mute, session-host removal and manual trust contacts replace a central moderation account. Do not invent global seller ratings or a trustworthy consensus on trades. Peers cannot request telemetry, cargo manifests, hidden locations, raw logs, game actions or files by path. Scope broadcasts to accepted sessions with bounded message size and rate.

## Voice plan

Implement push-to-talk, mute/deafen, explicit microphone permission, device selection/test, per-user volume, speaking lamps and clear disconnected/muted states. Start with four participants and test up to eight before expanding. Full-mesh upload/connection count grows with each participant; large-org voice needs a different, explicitly trusted topology. No recording or automatic transcription; a recipient can still record externally.

Use one established WebRTC implementation in a restricted voice worker. Verify audio/device licensing, Windows packaging, ICE policy and echo/noise behavior in a spike. The gameplay hub never exposes an audio-triggered command endpoint. Connecting a session does not automatically open the microphone. Default to headset-friendly PTT; avoid duplicate Discord and P2P capture unless the user explicitly selects it.

### Automatic proximity is a blocked feature

Two independent requirements are currently unmet:

1. **Data:** the reviewed official ActorLocation schema provides names/hierarchy, not actor XYZ or a list of nearby players. Same station name does not imply audible distance, and shard/game-instance identity alone is insufficient.
2. **Permission:** current CIG terms restrict telemetry transfer and pooling. Peer encryption does not make a transfer local. Consent is necessary but does not replace CIG permission.

Ship manually selected crew/area channels instead, labeled as user-declared channels with no distance guarantee. Do not auto-join a shared location channel using telemetry, and do not substitute screenshots, logs or keyboard commands to obtain/share coordinates. Keep a synthetic-only proximity simulator for design validation, with no real-game hook.

If a future official release explicitly supplies permitted coordinates and transfer rights, record the exact permission and schema first. Then design participant opt-in, coordinate frames/system/instance matching, stale/out-of-order handling, range hysteresis, attenuation, cadence, falsified-state tolerance and location privacy. Attenuation at the receiver is not a privacy guarantee: a modified recipient can amplify received audio. Data minimization must precede any spatialization.

## Discord

Discord is an optional convenience adapter: open/copy invitations, manually chosen channel links, and potentially supported Social SDK voice/status controls after access and scope validation. It is centralized even when media is end-to-end encrypted. Its SDK can spatialize audio when a game supplies positions; it does not discover Star Citizen coordinates or nearby app users.

Do not use user-token automation, self-bots, a shared bot secret in a desktop binary or automatic telemetry-rich presence. Default account linking is unnecessary. If SDK OAuth is used, follow the official desktop authorization flow and secure token storage. Do not assume a game-oriented SDK accepts an unaffiliated companion app; verify eligibility and license compatibility. Using Discord as invitation/signaling delivery is itself an explicit central-service choice.

## Implemented foundation (#4 partial)

The current synthetic-only host and native IPC enforce [ADR-0002](decisions/ADR-0002-finite-policy-foundation.md). External engines remain unavailable after consent; no LAN/UEX/update/peer/microphone/Discord path is activated. Current UI status is read-only application policy, not device-wide connection monitoring. [Policy validation](POLICY_VALIDATION.md) records the unrun packaged Windows process-tree trace and deny-network gate; #4 and #25 cannot be treated as fully accepted on unit/browser tests alone.

## Manual contacts (#32)

All contact handles, names, private notes and standings are `local_personal`; manual authorship does not make these records shareable. They travel only over fixed main-controller local IPC into app-local SQLite, with bounded private temporary copies for validated standard SQLite crash recovery. No contacts reach diagnostics, layout exports, peer DTOs, LAN, Discord or HTTP endpoints. Browser/overlay access is unavailable. No encryption-at-rest or secure-deletion claim is made. [Storage/recovery](CONTACTS_STORAGE.md) records paths, limits, errors and pending Windows/full-process privacy evidence.
