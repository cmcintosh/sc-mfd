# Official API and compatibility evidence

Issue [#2](https://github.com/cmcintosh/sc-mfd/issues/2), reviewed 20 December 2026. This investigation clears the original offline simulator to proceed; it does **not** clear a real-game integration or release containing CIG artifacts. No game, device, SDK executable or downloaded release archive was tested.

## Pinned evidence and version mismatch

The [machine-readable provenance record](evidence/official-api-2026-12-20.json) records repository commits, actual Git tree IDs, individual Git blob hashes, immutable file URLs and release metadata. These are retrieval/provenance records, not a claim that a binary has been verified.

| Source | Pinned identity | Finding |
|---|---|---|
| [Official SDK](https://github.com/cig-oss/starcitizen-sdk/tree/6142464dc436238ea2b69ba714de5605272742ea) | Commit `6142464dc436238ea2b69ba714de5605272742ea`; tree `d0018587b31eee34cad0de5fdb8e2780cd9e2c55` | Annotated release tag `sc-5.0.4` peels to this commit. |
| [SDK_VERSION.md](https://github.com/cig-oss/starcitizen-sdk/blob/6142464dc436238ea2b69ba714de5605272742ea/SDK_VERSION.md) | Blob `f2e58e2d0c32c324b642c02dd2bc98bf7d76c362` | Says game Alpha 5.0.0, package `sc.game.telemetry.v1`, crates/viewer 0.2.0. Records upstream Perforce provenance. |
| [StarDeck reference](https://github.com/cig-oss/sc-stardeck-plugin/tree/8e7c47f9f8834e31eb4363d9aff0d7fbd1ffc78b) | Commit `8e7c47f9f8834e31eb4363d9aff0d7fbd1ffc78b`; tree `f27899fd84802715c70cf4432d170f3b6efadbac` | Its reviewed `api.proto` and `types.proto` have the same blob IDs as the pinned SDK copies. |
| [Official telemetry guide](https://developers.robertsspaceindustries.com/sc/sdk/5.0.0/telemetry/) and [download page](https://developers.robertsspaceindustries.com/sc/sdk/5.0.0/download/) | Mutable pages, read on the review date | Navigation/download label is 5.0.4 despite the 5.0.0 URL. |
| [SDK release metadata](https://github.com/cig-oss/starcitizen-sdk/releases/tag/sc-5.0.4) | Archive and publisher-reported SHA-256 recorded in JSON | Archive not downloaded; digest not independently checked. Other release tags exist, so the web page's “only release” wording is not a reliable inventory. |

The package name alone does not establish patch compatibility. The release/docs label and SDK_VERSION game label conflict. Do not silently choose either, claim installed-game support, or invent a version-negotiation RPC. Before #5's real connection, obtain a matching documented artifact/build mapping, reconcile the mismatch and record a synthetic/real-game compatibility result. The pinned proto files are reference evidence only and are not vendored here.

The legacy [research snapshot](research-snapshot.json) mislabeled the StarDeck commit above as a Git tree. The new provenance record explicitly supersedes that one identifier; other legacy entries have not been reclassified without evidence.

## Capability map

“Declared” means the pinned schema or official guide describes the feature. It does not mean this application implements it or a running game supplied it. Paths are rooted at `TelemetryStreamResponse`; all declared rows still need #5/#10 live validation. Exact definitions: [api.proto](https://github.com/cig-oss/starcitizen-sdk/blob/6142464dc436238ea2b69ba714de5605272742ea/crates/sc-telemetry-proto/proto/sc/game/telemetry/v1/api.proto), [types.proto](https://github.com/cig-oss/starcitizen-sdk/blob/6142464dc436238ea2b69ba714de5605272742ea/crates/sc-telemetry-proto/proto/sc/game/telemetry/v1/types.proto).

| Requested capability | Official path/interface | Classification and implementation consequence |
|---|---|---|
| Session/freshness | `header`, `game` | Declared. Check sequence progress and session state; a connected frozen stream is stale. |
| Vitals/environment | `actor.vitals`, `actor.environment` | Declared. Gauge/presence semantics apply; no actor in menus is not a disconnected transport. |
| Seat/activity/player state | `actor.state` | Declared. Locomotion, crew role, operator mode, balance and CrimeStat are local personal data. |
| Named location | `actor.state.location` | Declared hierarchy, jurisdiction and armistice flag. Empty/absent must stay unknown. |
| Exact actor XYZ, nearby users | No such field/roster in reviewed messages | Unavailable in this schema. Named location, shard or quantum remaining distance is not a substitute for actor position. |
| Ship identity/hull/shields | `vehicle.state`, optional `health`, `shields.level/faces` | Declared. Handle absent health and 1/2/4 shield faces without inventing a layout. |
| Flight/fuel/instruments | `vehicle.state.flight.instruments` | Declared speed m/s, heading degrees, altitude m and fuel ratios. Optional quantum fuel/altitude differs from zero. |
| Systems and assists | `vehicle.state.power`, `flight.state/settings` | Declared booleans/enums and `Availability`. Availability is not identical to current active state. |
| Power pip allocation | No allocation field in reviewed `VehiclePowerState` | Manual/planned only. Boolean system power is not a numerical pip budget. |
| Quantum | `vehicle.state.quantum_travel` | Declared state, ratios, optional destination/ETA/path distance. Label reported vs locally estimated values. |
| Weapons/countermeasures | `weapons`, `turret` | Declared limited readiness/settings/preset and pod counts. No generic target roster, per-gun ammo or missile inventory established. |
| Tracked contract | `actor.state.tracked_contract` | Declared revision/details. Retain details only according to the once-per-revision contract; do not treat missing detail as a new empty contract. |
| Discrete events | `events` | Declared spawn/seat/downed/death/respawn family. Not a complete inventory, trade or mission-history API. |
| Performance/shard | optional `game.debug` | Declared only when enabled; guide says slower refresh than stream. A shard name does not establish spatial proximity. |
| Force-feedback domain | `force_feedback` | Type exists; guide says it is not populated yet. Do not advertise live recoil/resistance from its presence in a schema. |
| Cargo, owned blueprints, refinery queue, fitted parts | No complete authoritative interface established here | Manual/reference workflows first. Any later local log/OCR input needs its own permission, format, confidence and runtime evidence. |
| Prices/routes/mining calculation | Outside this API | Public/reference/manual inputs and local estimates. UEX and estimator versions require separate provenance. |

The only declared RPCs are `TelemetryStream`, `ListTriggerableActions` and `TriggerGameAction`. Native commands must come from the running supported game's advertised list, including its `holdable` indication. The proto bounds holds to ten seconds and reports unknown/unavailable/filtered/rate-limited outcomes. It does not establish the actual rate budget, every action's behavior or combat-action permission. No automatic retry of gameplay commands. The guide describes loopback port 2942, passphrase metadata and no transport encryption; SC MFD keeps this connection local and builds its own authenticated paired-device service.

## Use and distribution gate

The pinned [CIG LICENSE](https://github.com/cig-oss/starcitizen-sdk/blob/6142464dc436238ea2b69ba714de5605272742ea/LICENSE) matches StarDeck's license blob. Its source availability is not an MIT/GPL grant. Sections 1–3 restrict purpose, charging and artwork; sections 4–5 separately govern game integrations, deliberate player input and data. Those interface obligations cannot be dismissed by writing an independent client. The project decision is to keep personal game state on the PC/paired local peripherals and peer DTOs user-authored; encryption/consent alone does not authorize pooling telemetry.

The existing [GPL v3 text](../LICENSE) permits charging and prohibits added downstream restrictions (notably sections 4 and 10). CIG's additional purpose/free-access restrictions raise an unresolved combination/distribution question. This is an engineering release gate, not a legal conclusion about every possible arrangement. Do not label CIG files GPL, vendor its crates/protos, check in generated outputs derived from them, or assume a sidecar resolves the question. No such files are added in this issue. Before import/distribution, document an applicable permission or a reviewed compatible arrangement, notices and component boundaries. Preserve the root license in the meantime.

Art rights are separate from source rights. The SDK README mentions a separate asset license; this investigation does not approve it for SC MFD. Original vector placeholders and system fonts are sufficient for #3.

## Intended dependency and asset inventory

At the #2 investigation baseline the repository contained documentation only, with no lockfile, selected runtime version, downloaded font, reference dataset or distributable application. The later #3 scaffold selection is recorded in [dependency provenance](DEPENDENCIES.md). A candidate is not an approved dependency. Exact resolved versions, source licenses and transitive notices must be recorded when selected in #3 or the owning feature issue.

| Component/input | Status today | Rights/provenance work before use |
|---|---|---|
| Original SC MFD code/contracts/synthetic fixtures | Authorized original work; root GPL retained | Record new-file provenance; no copied upstream implementation. |
| Rust/Tauri/React/TypeScript/Vite | Proposed stack, versions unselected | Pin manifests/lockfiles; inspect exact package and transitive licenses/notices; establish supported toolchain. |
| tokio/gRPC/protobuf/HTTP/WebSocket/SQLite/credential libraries | Candidate families, packages unselected | Review resolved versions, generated-code provenance, native/system dependencies and bundling. CIG schema rights remain a separate gate. |
| CIG SDK/protos/generated client/StarDeck code | Reference inspection only; import blocked | Resolve the compatibility/interface terms and distribution notices first. |
| AuxHUD/Spooner/Subliminal code or art | Design references only; excluded from scaffold | No copying from proprietary/restrictive sources; independently implement requirements. |
| Fonts/icons/ship silhouettes/panel materials/sounds | None selected or imported | System fonts/original code/SVG placeholders first; exact licensed files and provenance before bundling. |
| UEX/community game data | Planned optional source, no cache imported | Recheck API/data/attribution/retention terms at #12; API usage permission does not establish rights to every image/dataset. |
| WebRTC/Discord/AI/vendor hardware SDKs and models | Optional future modules, unselected | Check eligibility, exact artifact/model/dependency licenses and redistribution rights in owning issues. No approval inferred here. |

See [ADR-0001](decisions/ADR-0001-official-api-and-distribution-gates.md) for executable release decisions: proceed with original synthetic code now, keep real-game artifact integration and automatic proximity blocked, and collect the missing evidence in the owning issues.
