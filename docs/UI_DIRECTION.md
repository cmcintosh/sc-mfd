# Two surfaces, one instrument language

Owner feedback, 23 December 2026: the current build works, but its presentation feels like a development dashboard. The desktop should feel closer to Subliminal Overlay; external displays should feel closer to GameGlass. This direction replaces the earlier shared-card emphasis. AuxHUD remains a secondary reference for tactile restraint.

This is an **original visual study**, not an alpha.3 application or a claim of LAN/native capability. The current alpha.2 renderer, window/focus behavior, controls, storage and release manifest are untouched.

## Review the prototype

Open [the self-contained prototype](design/cockpit-direction/index.html) locally in a modern browser. It contains no external assets, font requests, application APIs, storage, telemetry or third-party code. To use a loopback static server instead, from the repository root run `python -m http.server 48922 --bind 127.0.0.1 --directory docs/design/cockpit-direction` and open `http://127.0.0.1:48922/?view=overlay`. Select Overlay, Tablet or Phone in the study header; direct query values are `overlay`, `tablet` and `phone`.

All readings and contacts are synthetic. Page navigation, widget tabs, the light/dark abstract backdrop, minimal presentation and layout guides work. Ship-action keys remain disabled with the reason shown. Layout guides are illustrative; drag/resize, layout persistence, pairing and real game controls are not implemented. System fonts keep the study offline; selecting and packaging a licensed production label/numeric font remains work under #7.

## Desktop: a quiet overlay canvas

Use small independent widgets with a thin header and optional tab strip. The center of the game stays open. Source and connection state occupy a compact rail; setup, permissions, scenario selection and advanced diagnostics belong in the controller, rather than covering the game. Opaque-enough graphite backplates protect legibility without expensive blur. Amber means caution/stale, not a decorative theme color. Unknown values use explicit labels or an em dash, and a real zero stays zero.

The study shows Flight, an Objective/Standings tab stack, and Suit/Environment. The abstract horizon is an original CSS background for presentation, never an imported game screenshot. Manual standings are an illustration only; production contacts are still controller-only under #32. Do not introduce overlay contact disclosure or game identity matching just by adopting this layout.

![Original compact desktop composition](design/cockpit-direction/overlay.png)

## External displays: a cockpit, not a smaller dashboard

Use a full-surface MFD with grouped systems, recessed apertures, generous spacing and illuminated ivory/ice-white keycaps. Labels sit above controls; state lamps and words sit below. The button face and the confirmed state are separate. Disabled, unavailable and unknown must remain distinguishable, even when the illustrative keycap is bright. No action is inferred from a pressed-looking key.

Flight, Systems and Power have direct page navigation. Tablet landscape can show instruments beside controls, plus secondary navigation/emergency groups. Phone portrait reflows into a single vertical MFD with touch-sized page keys; it does not scale down a desktop canvas. Destructive controls require their own supported native action/confirmation design under #10; the study's emergency key is disabled.

![Original tablet cockpit](design/cockpit-direction/tablet.png)

![Original phone layout](design/cockpit-direction/phone.png)

## Component contract

| Element          | Desktop overlay                             | Touch display                                        |
| ---------------- | ------------------------------------------- | ---------------------------------------------------- |
| Frame            | 1px hairline, 4px radius, compact header    | Recessed bezel, corner index marks, larger grouping  |
| Density          | Small glanceable modules, open center       | 48–66px key faces, clear reach and page hierarchy    |
| State            | Quiet text, short bars, warning accent      | LED plus state word, strong numerical hierarchy      |
| Interaction      | Tabs, explicit interaction/edit modes       | Large direct page keys, deliberate supported actions |
| Personal records | Controller-only until separately authorized | No contact/device sharing implied by this study      |
| Motion           | No ambient pulse or necessary animation     | Local feedback only; reduced-motion respected        |

Initial tokens: base `#070c10`, panel `#10191e`, primary text `#edf3f5`, secondary `#94a7b1`, cyan `#9edce5`, amber `#e8b569`, critical `#ec9692`. Use tabular numeric forms. Production labels should be 12–14px on desktop and 14–16px for touch reading distance; the study's tiny source/index captions are not a final minimum-size verdict. Validate actual device distance and DPI before locking typography. Provide a font-scale preference rather than shrinking labels to fit more controls.

## Implementation tasks and boundaries

1. **#7 — renderer foundation:** extract original theme tokens and widget/bezel primitives; separate normal controller setup from the instrument presentation. Apply the compact overlay treatment within the existing native window boundary first. Do not expand the native canvas or change click-through/focus on a CSS assumption.
2. **#7 — layout behavior:** add actual keyboard/pointer move/resize/snap/tab stacks, lock/undo/reset and versioned layout-only persistence/import/export. The study does not complete those acceptance rows.
3. **#9 — device renderer:** implement independent touch navigation and actual-size scaling/calibration. Keep this preview explicitly local until #8 supplies authenticated pairing/scopes and TLS onboarding. A phone-sized screenshot is not a connected-phone test.
4. **#22 — optional assets:** only after component review, consider original subtle material or branding concepts with provenance. Functional labels, icons, state, geometry and values stay in code/SVG; no images are needed for this study.
5. **#6/#25 — acceptance:** retain real Windows focus/recovery/DPI/performance and process-egress gates. Owner feedback that alpha.2 functions is useful, but does not supply the named hardware matrix or transport evidence.

## Reference and asset provenance

Reviewed primary references: [Subliminal Overlay's project and browser demonstration](https://sc-overlay.subliminal.gg/) and [GameGlass's Star Citizen panel presentation](https://gameglass.gg/games/star-citizen), 23 December 2026. Subliminal informs compact independently arranged/tabbed widgets; GameGlass informs grouped touch controls and physical-button readability. These are conceptual references, not licensed component or artwork inputs. No source, screenshots, fonts, logos, manufacturer skins or game models from either project are bundled. All prototype HTML/CSS, geometry and synthetic content are original project work. The three PNGs are browser captures of this original prototype, not generated artwork or copied reference pictures.

## Verification

Local browser checks exercise surface selection; widget/page tabs and arrow/Home/End keyboard navigation; guide/minimal/restore controls; disabled ship keys; unknown, stale and valid-zero labels; no horizontal overflow; no page errors; and no nonlocal requests. Screenshot targets are 1920×1080, 1280×800 and 390×844. Reduced-motion is handled without essential animation. This is a browser design check, not Windows native focus, real-device, game, performance or full-process privacy evidence.

Executed results: PASS at all three named default viewports, with no horizontal or vertical overflow; all three phone pages fit 390×844. Device key/page labels are at least 14px and essential control/state labels at least 12px in computed browser styles. Direct `file://` opening and Phone/Power navigation passed as well as loopback serving. Each served surface requested only its initial local document; page errors and nonlocal requests were zero. No runtime/native or device result is implied.
