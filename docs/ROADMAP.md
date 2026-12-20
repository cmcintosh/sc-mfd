# Implementation roadmap

Baseline: 20 December 2026. Planning is complete; the original offline simulator is implemented and the partial #4 policy foundation is under review. Packaged privacy/runtime and live integration acceptance remain pending; see [status](STATUS.md). [Master tracker](https://github.com/cmcintosh/sc-mfd/issues/1).

## Delivery sequence

| Milestone | Result | Exit gate |
|---|---|---|
| M0 — prove the foundation | Runnable offline simulator, API/rights evidence, enforceable policy and measured Windows shell. | #2 decisions documented; #3/#4/#6 useful and tested. Unresolved live rights do not block simulator work. |
| M1 — useful cockpit MVP | Real supported instruments, compact original overlay, one paired local tablet, deliberate native actions, saved layouts. | #5/#7/#8/#9/#10 accepted; relevant #24/#25 rows pass on named hardware/game build. |
| M2 — activity tools | Local progress/journal, UEX trade planning and mining/refinery workflow; optional original art. | #11/#12/#13 accepted; source/age/confidence and offline behavior verified. #22 is optional polish. |
| M3 — physical devices | One validated deck and USB panel; haptics only on a proven base. | #14/#15 device matrix with real hardware evidence. |
| M4 — peer communications | Invitation-only chat/trades and small-group voice, optional trusted networking and Discord. | #16/#17/#18 accepted with direct/NAT/relay tests. #19 stays gated; #20 optional. |
| M5 — advanced workspace | Local copilot and richer loadout/map/crafting/replay tools. | #21/#23 individually justified by use and tested; no cloud or telemetry-sharing regression. |

After M2, M3 and M4 are independent product branches: prioritize peer voice before extra hardware if that is more useful. Dependencies in individual issues remain authoritative. #24 and #25 are continuous workstreams; close their MVP criteria for the MVP, retain later release rows openly pending.

## Start order and scope discipline

1. Read #2 and create its evidence/decision record. If external clarification is needed, record the precise blocker and continue safe simulator work.
2. Implement #3 as the first runnable PR. Document the actual prerequisites and commands; do not add online accounts or sample analytics.
3. Implement #4 and #6 as separate scoped PRs; neither needs a real game to make progress.
4. Once the official integration/distribution gate is resolved, implement #5, then #7/#8 and #10; finish #9 and the MVP rows of #24/#25.
5. Add M2 features one at a time. Advance optional networking/hardware only when the local cockpit remains stable.

Priorities: P0 = foundational/release boundary; P1 = intended product capability; P2 = expansion or gated capability. Phase labels are issue-title prefixes because no repository-wide label taxonomy or milestones were changed. No dates or delivery estimates are promised before the platform, rights and device spikes establish effort. A local coding agent can accelerate code writing; actual Windows/game/hardware acceptance still requires those environments.

## Issue index

| Issue | Phase / priority | Scope | Depends on |
|---|---|---|---|
| [#1](https://github.com/cmcintosh/sc-mfd/issues/1) | PLAN / P0 | SC MFD delivery plan and implementation tracker | — |
| [#2](https://github.com/cmcintosh/sc-mfd/issues/2) | M0 / P0 | Verify official API capabilities, permitted data use and source-license compatibility | — |
| [#3](https://github.com/cmcintosh/sc-mfd/issues/3) | M0 / P0 | Scaffold shared UI, Rust host, contracts, simulator and CI | — |
| [#4](https://github.com/cmcintosh/sc-mfd/issues/4) | M0 / P0 | Implement host capabilities, data classification and outbound-network policy | #3 |
| [#5](https://github.com/cmcintosh/sc-mfd/issues/5) | M1 / P0 | Connect official telemetry with version, presence and freshness handling | #2, #3, #4 |
| [#6](https://github.com/cmcintosh/sc-mfd/issues/6) | M0 / P0 | Prove Windows overlay focus, transparency, mixed DPI and recovery | #3, #4 |
| [#7](https://github.com/cmcintosh/sc-mfd/issues/7) | M1 / P0 | Build original cockpit design system and movable/tabbed widget layouts | #3, #6 |
| [#8](https://github.com/cmcintosh/sc-mfd/issues/8) | M1 / P0 | Implement secure LAN pairing, scoped clients and reconnect protocol | #4, #3 |
| [#9](https://github.com/cmcintosh/sc-mfd/issues/9) | M1 / P1 | Deliver responsive phone, tablet, spare-monitor and calibrated MFD views | #7, #8, #5 |
| [#10](https://github.com/cmcintosh/sc-mfd/issues/10) | M1 / P0 | Implement deliberate-user native actions with guard, deduplication and confirmation | #5, #4, #8 |
| [#11](https://github.com/cmcintosh/sc-mfd/issues/11) | M2 / P1 | Add local journal, mission/blueprint progress and optional permitted log adapter | #2, #5, #7 |
| [#12](https://github.com/cmcintosh/sc-mfd/issues/12) | M2 / P1 | Build opt-in UEX cache, local trade routes and hauling/payout planning | #4, #7 |
| [#13](https://github.com/cmcintosh/sc-mfd/issues/13) | M2 / P1 | Build mining/refinery/salvage tools with optional strictly local OCR | #7, #11, #4 |
| [#14](https://github.com/cmcintosh/sc-mfd/issues/14) | M3 / P1 | Add Stream Deck/OpenDeck adapter and local audio/page controls | #10, #9, #2 |
| [#15](https://github.com/cmcintosh/sc-mfd/issues/15) | M3 / P2 | Add serial/ESP32 panels, LEDs and gated force-feedback adapters | #10, #14 |
| [#16](https://github.com/cmcintosh/sc-mfd/issues/16) | M4 / P1 | Implement invitation-only peer identity, signaling and direct/relay networking | #4, #2 |
| [#17](https://github.com/cmcintosh/sc-mfd/issues/17) | M4 / P1 | Implement peer chat, expiring trade offers and crew coordination | #16, #7, #12 |
| [#18](https://github.com/cmcintosh/sc-mfd/issues/18) | M4 / P1 | Deliver small-group P2P voice with PTT, mute and explicit relay mode | #16, #17 |
| [#19](https://github.com/cmcintosh/sc-mfd/issues/19) | GATE / P2 | Validate automatic proximity voice feasibility; keep real-game feature disabled | #2, #18 |
| [#20](https://github.com/cmcintosh/sc-mfd/issues/20) | M4 / P2 | Add optional Discord invitations and supported voice convenience integration | #2, #17, #18 |
| [#21](https://github.com/cmcintosh/sc-mfd/issues/21) | M5 / P2 | Add optional local-only speech and copilot with narrow confirmed actions | #10, #11, #4, #12 |
| [#22](https://github.com/cmcintosh/sc-mfd/issues/22) | M2 / P2 | Produce original GUI asset concepts with delegated design review and provenance | #7, #6 |
| [#23](https://github.com/cmcintosh/sc-mfd/issues/23) | M5 / P2 | Expand Ready Room with loadout, fleet, map, crafting and local replay tools | #11, #12, #13, #7, #2 |
| [#24](https://github.com/cmcintosh/sc-mfd/issues/24) | M1-M5 / P1 | Deliver backups, redacted diagnostics, signed/manual updates and release packaging | #3, #4, #2 |
| [#25](https://github.com/cmcintosh/sc-mfd/issues/25) | M1-M5 / P0 | Maintain release acceptance matrix for privacy, Windows/game/device behavior and performance | #3, #4, #6 |

## Review and tracking

Each issue includes scope and acceptance checkboxes. Use one branch and PR per reviewable slice, updating STATUS.md and the relevant ADR. The project manager reviews the diff, commands/results, permissions, protocol boundaries and visible behavior at the exact PR head. CI is evidence, not a substitute for the specific acceptance matrix. Findings include severity, file/line, trigger, impact and a concrete correction. Re-review after the fixing commit; a successful earlier commit does not approve later changes.

No background monitor was configured. When a PR or commit is supplied in this conversation, the project manager can inspect it through GitHub, post authorized review feedback, and update the tracker. Work does not continue autonomously between conversations without an explicitly configured automation.

