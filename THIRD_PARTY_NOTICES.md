# Third-party notices for scaffold source

SC MFD's original code, schemas and fixtures use the root GPL v3 license. No CIG code, protocol files, models, sounds or artwork are included.

The generated standalone validators under `packages/contracts/src/validate-*.mjs` are produced from SC MFD's original schemas with AJV 8.20.0 and esbuild 0.27.1. Their bundled Unicode-length/runtime helpers include permissively licensed code:

- AJV — copyright Evgeny Poberezkin; [MIT license](licenses/AJV-MIT.txt).
- esbuild — copyright Evan Wallace; [MIT license](licenses/ESBUILD-MIT.txt).

Preserve these notices and license texts with those source files and distributable builds containing them. Other dependencies are downloaded through their package managers and carry their own notices/licenses; resolved versions and inventory are documented in [dependency provenance](docs/DEPENDENCIES.md). Full installer/SBOM/transitive-license assembly and desktop release clearance remain pending #24. This source notice is not a claim that a final installer has been audited.

The portable simulator's HTTP server uses these pinned MIT dependencies (issue #29):

- Hyper 1.13.1 — [upstream MIT text](licenses/HYPER-MIT.txt).
- hyper-util 0.1.22 — [upstream MIT text](licenses/HYPER-UTIL-MIT.txt).
- http-body-util 0.1.5 — [upstream MIT text](licenses/HTTP-BODY-UTIL-MIT.txt).
- Tokio 1.55.0 — [upstream MIT text](licenses/TOKIO-MIT.txt).

The source does not vendor their implementation. Preserve their notices and the applicable transitive dependency licenses when assembling a distributable; the final release/SBOM gate above remains open.

The Windows shell experiment optionally links tauri-plugin-global-shortcut 2.3.1 and global-hotkey 0.7.0. Both offer MIT OR Apache-2.0; this repository preserves their selected MIT notices in [TAURI-GLOBAL-SHORTCUT-MIT.txt](licenses/TAURI-GLOBAL-SHORTCUT-MIT.txt) and [GLOBAL-HOTKEY-MIT.txt](licenses/GLOBAL-HOTKEY-MIT.txt). Preserve all applicable notices in a distribution. The complete native graph, including existing Tauri/tray dependencies and target-specific libraries, still needs the release assembly/audit tracked in #24.
