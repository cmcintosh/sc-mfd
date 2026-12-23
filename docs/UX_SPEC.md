# Interface and original asset brief

## Visual direction

Owner direction (23 December 2026): use two distinct surfaces. Desktop follows Subliminal Overlay's compact, independently arranged/tabbed widget philosophy with an open game center. External displays follow GameGlass's grouped cockpit-panel philosophy with illuminated physical-looking keys, recessed bezels and generous touch targets. AuxHUD remains a secondary reference for tactile restraint. Build original geometry, colors, sound, typography and branding; do not trace screens or copy source, skins or manufacturer/game artwork. See [the concrete visual study and implementation split](UI_DIRECTION.md). The study changes no production renderer or native behavior.

Start with one polished **Flight** theme: dark navy/graphite, cool cyan for normal instrumentation, amber for caution, red for critical, and neutral white text. Theme via tokens so warm Industrial and low-light Military variations can follow. Names are descriptive internal concepts, not CIG manufacturer brands. Never rely on color alone; use labels, shapes and icons. Provide high-contrast, reduced-motion, silent and low-brightness modes.

Use licensed locally bundled fonts: a readable condensed face for labels and a monospaced numeric face with tabular digits. Minimum practical touch label 14–16 px, desktop dense label 12–14 px; validate at actual device distance/DPI. Touch targets start at 44 CSS px. Keep meaningful controls/labels in HTML/SVG, separate from textures. Background decoration must not lower contrast or impair frame time.

## Information structure

The persistent rail contains connection/source state, activity profile, alerts, Communications, Ready Room, layout lock and Settings. Network status has an obvious Local / LAN / Direct peer / Relay / Discord indicator. A microphone lamp reflects actual capture state, not just a saved preference. Essential flight instruments never disappear because an online service fails.

| View | Main modules | Interaction |
|---|---|---|
| Flight | Shield/hull diagram, flight tapes, fuel/boost, supported systems and compact contract. | Large toggles, bezel pages, guarded destructive controls if actually supported. |
| Combat display | Shields, power, warnings, supported weapon telemetry and countermeasure readings. | Display-first; no combat automation or invented native actions. |
| Industry | Mining/manual scan calculator, refinery timers, material targets and crew split. | Numeric entry and explicit OCR enablement with a capture-region preview. |
| Travel | Quantum state where provided, selected plan, timers and arrival reminder. | Estimated vs reported ETA clearly distinguished. |
| On foot / EVA | Vitals, environment and contract objective. | Prioritize oxygen and environment; no noisy cockpit animation. |
| Ready Room | Trade, journal/progress, fleet/loadout notes, maps/references, communications and device setup. | Conventional tabs, search and clear source/version badges. |

## Layout model

Each saved layout is a grid of widget instances with stable ID, type, minimum size, position, span, tab group, visibility and safe configuration. A per-device profile references a base layout plus local overrides. Keep layout schema versions/migrations and an Undo/Reset path. Do not share private text/reading values when exporting a layout.

In Edit mode, show a parts tray with real component previews, snap guidelines and keyboard move/resize commands. Dragging one widget onto another offers a tab stack; it does not silently erase either. Locked mode disables accidental layout changes. Layout export/import validates bounds, limits and allowed resources. Recovery from a missing monitor moves windows onto a visible screen.

Automatic activity/seat switching uses a debounce and stable transition. A manually chosen page stays pinned until the user resumes Auto or changes activity under a documented rule. Show the pending destination subtly; never steal text-entry focus or move a control under the pointer during a press. Keep each screen's selection independent.

## Overlay behavior

Default to a compact status rail plus two useful widgets. A dedicated interaction hotkey temporarily enables clicks; a separate edit mode moves widgets. Support an alternative toggle mode for accessibility. Focus returns to the game predictably. Keyboard input is accepted only in a deliberate text-entry state. Verify transparent-window hit testing, tray recovery, mixed DPI, touch and multiple GPUs on Windows; this is a release gate, not a CSS-only detail.

Borderless/windowed is the initial supported game mode. Explain exclusive fullscreen limitations in setup. Provide Hide All and emergency Restore Window actions. OBS gets a distinct read-only output with a selected field list; hiding the overlay from capture is not a guarantee against every capture method. Local game information should not enter a stream unless the user intentionally chooses it.

## Devices and onboarding

First launch offers Explore Simulator or Connect Game. Show only the documented game settings, version match and passphrase entry needed for the next step. Then choose Desktop, Spare Monitor or Pair Local Device. Pairing includes trust setup, a device name and read/control grants; screen size presets are suggestions, not fixed layouts.

Validate at phone portrait (~390×844 CSS px), tablet landscape (~1280×800), normal desktop (1920×1080) and narrow ultrawide (2560×720). Include bezel/aperture calibration with safe insets, rotation, alignment marks and a reversible test pattern. On small devices, show one MFD at a time with direct page access; don't shrink a desktop dashboard to illegible size.

Disconnected, stale, missing-field, permission-denied, unsupported-version and simulator states must look distinct. An unknown switch uses a dash or UNKNOWN; it must not look off. Alerts use priority, deduplication, hysteresis and a quiet period. Acknowledging an alert silences presentation, not the condition. Do not generate repeated spoken warnings on every frame.

## Original graphics pipeline

Functional visuals are code/SVG: gauges, tapes, switch geometry, shield arcs, warning lamps, icons and labels. Generated images are optional decoration: subtle panel material, a neutral Ready Room background and original emblem concepts. The UI must work with all generated art removed.

When the component layout is stable, the orchestrator may delegate two asset explorations: one for restrained cockpit materials and one for original branding/empty-state illustration. Use synthetic briefs only, with no game screenshot, telemetry, player identity or proprietary reference asset. An image-generation tool can produce concepts; a design review selects and prepares them. Do not treat image output as a precise diagram or finished control surface.

Track assets in a manifest: filename, author/tool, date, prompt/brief, source rights, modifications, intended placement, dimensions and accessibility/performance notes. No CIG/RSI logos, extracted ships, copied AuxHUD/Subliminal screens or licensed voices. Avoid readable text baked into art. Supply scalable vectors or lossless/optimized raster derivatives as appropriate and package everything locally.

Acceptance includes side-by-side screenshots at target sizes using synthetic data, keyboard navigation, contrast/focus review, reduced-motion mode and an asset-free fallback. Initial planning does not require generating art before a usable component system exists.

## Implemented manual contacts (#32)

The normal controller includes a private local contact organizer with labeled/icon-bearing Friendly/Neutral/Hostile badges, handle/display-name/notes editor, search/filter and explicit deletion confirmation. Unlisted is distinct from rated Neutral and is evaluated against all contacts, even when filters hide a row. Duplicate/renamed handles retain separate local IDs and are never verified or automatically matched to game players. Failed saves preserve drafts; revision conflicts offer deliberate reload/review. Contacts are unavailable in browser/overlay views. See [storage and recovery](CONTACTS_STORAGE.md).
