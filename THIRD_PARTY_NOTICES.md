# Third-party notices

SC MFD's original code, schemas and fixtures use the root GPL v3 license. No CIG code, protocol files, models, sounds or artwork are included.

The generated standalone validators under `packages/contracts/src/validate-*.mjs` are produced from SC MFD's original schemas with AJV 8.20.0 and esbuild 0.27.1. Their bundled Unicode-length/runtime helpers include permissively licensed code:

- AJV — copyright Evgeny Poberezkin; [MIT license](licenses/AJV-MIT.txt).
- esbuild — copyright Evan Wallace; [MIT license](licenses/ESBUILD-MIT.txt).

Preserve these notices and license texts with those source files and distributable builds containing them. Other dependencies carry their own notices/licenses; resolved versions and provenance are documented in [dependency provenance](docs/DEPENDENCIES.md). The finite portable-preview assembly includes actual selected dependency texts and an inventory, including build-tool extras. It is not a legal clearance or claim that a final installer has been audited.

The portable simulator's HTTP server uses these pinned MIT dependencies (issue #29):

- Hyper 1.13.1 — [upstream MIT text](licenses/HYPER-MIT.txt).
- hyper-util 0.1.22 — [upstream MIT text](licenses/HYPER-UTIL-MIT.txt).
- http-body-util 0.1.5 — [upstream MIT text](licenses/HTTP-BODY-UTIL-MIT.txt).
- Tokio 1.55.0 — [upstream MIT text](licenses/TOKIO-MIT.txt).

The Git repository does not vendor their implementation. The preview's separate source archive vendors both locked Cargo graphs. Preserve all applicable notices with distributions.

The Windows shell experiment optionally links tauri-plugin-global-shortcut 2.3.1 and global-hotkey 0.7.0. Both offer MIT OR Apache-2.0; this repository preserves their selected MIT notices in [TAURI-GLOBAL-SHORTCUT-MIT.txt](licenses/TAURI-GLOBAL-SHORTCUT-MIT.txt) and [GLOBAL-HOTKEY-MIT.txt](licenses/GLOBAL-HOTKEY-MIT.txt). Preserve all applicable notices in a distribution.

The preview inventory includes the complete reachable Windows native graph (including build dependencies) and installed locked npm registry packages. Actual root license/notice files are preserved, including both alternatives where provided. Reviewed omissions in published crate packages are supplied from pinned upstream sources through `release/license-overrides.json`; MPL-2.0's standard text is preserved for selectors. The WebView2 loader static library is byte-matched to Microsoft's WebView2 SDK 1.0.3800.47. Its separate [SDK license](licenses/PREVIEW-WEBVIEW2-SDK-LICENSE.txt) and [SDK notice](licenses/PREVIEW-WEBVIEW2-SDK-NOTICE.txt) are preserved. The Windows WebView2 runtime itself is not bundled. See [preview source/build details](docs/PREVIEW_BUILD.md) for inventory scope and limitations.
