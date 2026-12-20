# Local coding-agent handoff

## Copyable starting instruction

```text
Work in https://github.com/cmcintosh/sc-mfd.

Read AGENTS.md, README.md, docs/PRODUCT_PLAN.md, docs/ARCHITECTURE.md,
docs/PRIVACY_AND_NETWORKING.md, docs/PROTOCOLS.md, docs/UX_SPEC.md,
docs/ROADMAP.md and docs/STATUS.md. Fetch the current issues before starting;
their bodies and dependencies may have changed after this handoff.

Start with issue #2's API/rights/capability evidence. Document what is verified,
what is unsupported and what still needs clarification. Do not import CIG SDK
code or restricted upstream art into this GPL repo by assumption. If a live
integration/distribution question is blocked, record it and continue with the
offline simulator portion of #3. Do not stall all useful work on that gate.

Implement #3 as the first runnable vertical slice on a new branch. Use synthetic
data, locally bundled permitted assets and zero application internet traffic at
runtime. Establish and run real build/test commands, document prerequisites,
then open a scoped PR with exact tested commit and results. Follow with separate
PRs for #4 (policy boundary) and #6 (Windows shell spike).

The target is one local Rust hub, a Tauri 2 Windows shell and shared React/TS
instrument UI for overlay, paired local displays and Ready Room. Keep boundaries
independent so the early shell evidence can justify a documented change.

Do not implement the whole backlog in one pass. Keep docs/STATUS.md and decision
records current. Report the next useful issue after each PR. Do not claim real
game, browser TLS onboarding, audio or hardware checks passed unless performed.

Core rules: no account/backend dependency; no analytics or automatic reports;
personal telemetry/log/OCR/derived state stays on the PC and paired local
peripherals; every game action requires deliberate input and host validation.
No peer command path, macros, memory reads, injection, remote provider fallbacks
or arbitrary web widgets. Automatic proximity voice stays disabled under #19.

When you finish a PR, provide its URL, exact head SHA, implementation summary,
commands/results, new data flows/permissions and unresolved acceptance rows.
The project manager will review the GitHub diff and return specific feedback.
```

## Continuing an existing branch

Fetch current main, issue discussion, PR reviews and current branch head first. Respect other work. Resolve feedback with small commits and reply with file/line and verification evidence. Do not silently change stack, policy or protocol to get a check passing. Update the decision record when a material constraint changes. Recheck the current primary docs before changing a game-version adapter or external SDK.

The repo now includes an original synthetic-only scaffold; see DEVELOPMENT.md for actual commands and STATUS.md for performed checks. The full PROTOCOLS design is broader than the implemented /sim/v1 subset. Existing issues are not evidence that their features exist.

## Definition of done for a slice

- Acceptance criteria implemented or explicitly marked blocked, with no concealed deferred requirement.
- Relevant positive, negative and recovery checks executed at the reported commit.
- Sensitive-data and outbound-network review appropriate to the change.
- UI evidence at relevant sizes using synthetic content; Windows focus evidence for native window changes.
- Fresh install/migration and offline paths considered when touched.
- Source/dependency/asset provenance recorded where introduced.
- STATUS.md and any ADR updated; next action and unresolved human/device checks stated.

Do not close a whole issue when essential live acceptance is pending. A narrower scaffolding PR may merge with those rows visibly open. Use the PR template and attach sanitized results, never raw gameplay logs or active pairing data.

## Project-manager review loop

The user supplies a PR/commit URL here. The manager fetches the live diff and current head through GitHub, compares it with the relevant issue/contracts, reviews tests and relevant source, and checks CI evidence. The manager posts a review or issue feedback within the user's authorized project scope, distinguishing blocking defects from suggestions. Fixes are reviewed at the new head. Changes are not automatically merged unless the user authorizes merging.

The project manager can delegate original GUI asset tasks when #22 is ready. Generation uses synthetic design briefs; no player data goes to an image service. Review generated art for originality, licensing/provenance, contrast and performance before it enters a release. No image assets were generated in this planning pass.
