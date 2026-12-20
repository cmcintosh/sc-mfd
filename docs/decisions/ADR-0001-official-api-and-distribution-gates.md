# ADR-0001: Official API evidence and distribution gates

Date: 20 December 2026. Related issues: [#2](https://github.com/cmcintosh/sc-mfd/issues/2), #3, #5, #10, #19, #24.

Status: **Accepted for the offline implementation path; live integration and artifact distribution remain blocked pending evidence.**

## Context

The [capability review](../API_CAPABILITY_REVIEW.md) and [pinned provenance](../evidence/official-api-2026-12-20.json) establish an official local interface and selected schema semantics. They do not establish a tested game build or compatibility between the existing GPL project and imported CIG materials. Official release/docs say 5.0.4 while the pinned release's SDK_VERSION says Alpha 5.0.0. Precise actor positions and a nearby-user roster are absent; the official guide says force_feedback is not populated.

## Decision and gates

| Gate | Decision now | Evidence needed to pass |
|---|---|---|
| Original offline simulator (#3) | **PASS to implement**, not a runtime test pass | Independent original contracts/fixtures, no CIG artifact/generated source or game access; later code/build/offline checks remain mandatory. |
| Candidate stack/dependencies | **Pending selection** | Exact versions/lockfiles, compatible source/transitive licenses, notices and actual build commands. |
| CIG code/proto/generated artifact import and release | **BLOCKED** | Applicable permission or a reviewed compatible distribution arrangement, recorded artifact scope/rights/notices; root license not silently changed. Independent implementation/process separation is not assumed sufficient. |
| Supported real-game adapter (#5) | **BLOCKED for live claims** | Reconciled docs/tag/SDK_VERSION mapping, exact installed game/schema, permitted-use basis and actual connection/field/error evidence. Synthetic adapter tests may proceed under original contracts. |
| Native actions (#10) | **BLOCKED for live claims** | Above gates, actual advertised actions/holds/status behavior and deliberate-input guard tests; no telemetry/timer-driven command path. |
| Paired peripherals (#8/#9) | **Permitted product direction; not implemented/validated** | Authenticated scoped local-device service, actual trust/reconnect tests; game API/passphrase remains PC-only. |
| Automatic real-game proximity/cross-player telemetry (#19) | **BLOCKED** | Official precise position/instance semantics plus express allowed-transfer/pooling basis, dedicated reviewed decision and runtime/privacy tests. Both independent conditions must pass. |
| CIG/third-party artwork | **Not approved** | Specific rights/provenance and asset review. Original placeholders are sufficient now. |

This is not a legal opinion or an authorization to accept contractual terms on the user's behalf. If external clarification is necessary, record the exact question and recipient in #2/#5; do not send it without the user's explicit instruction. Browsing/reference review does not supply that clarification.

## Consequences

Proceed with #3, then policy and Windows-shell work, on independent original synthetic code. Do not stall useful offline work. Reference the pinned definitions for findings, not as a vendored dependency. Keep no claims of installed-game support, confirmed transfer rights or verified hardware until the relevant evidence exists.

This investigation can be reviewed/merged as a finite documentation deliverable while the above product gates remain open. The owner of #5/#19/#24 must retain those gates; closing the investigation is not a release approval. Reopen this decision on new official terms, release metadata or incompatible observations, with exact sources and reviewer approval.
