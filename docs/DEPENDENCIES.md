# Scaffold dependency provenance

Selected for issue #3 on 20 December 2026. Root LICENSE is unchanged. All simulator contracts, fixtures, host/UI code and the build-time icon are original work. There is no imported CIG SDK, proto, generated CIG client, game artwork, downloaded font or copied overlay implementation.

| Component | Pinned direct version | Upstream license / role |
|---|---|---|
| Rust | 1.100.1 | MIT OR Apache-2.0 toolchain; rust-toolchain.toml. |
| serde / serde_json | 1.0.228 / 1.0.145 | MIT OR Apache-2.0; typed domain and JSON. |
| Hyper / hyper-util / http-body-util | 1.13.1 / 0.1.22 / 0.1.5 | MIT; bounded HTTP/1 loopback serving, server-only features. |
| Tokio | 1.55.0 | MIT; current-thread IO/time runtime, no multi-thread runtime or process feature. |
| React / React DOM | 19.3.1 | MIT; bundled local UI. |
| Tauri Rust / build | 2.13.0 / 2.8.1 | MIT OR Apache-2.0; Windows-only shell entry/build tooling. |
| Tauri JS API / CLI | 2.13.0 / 2.13.1 | MIT OR Apache-2.0; local IPC and development CLI. |
| TypeScript | 7.1.2 | Apache-2.0; development typecheck. |
| Vite | 8.4.4 | MIT; local development/bundling. |
| AJV | 8.20.0 | MIT; project-schema validator generation. |
| json-schema-to-typescript | 16.0.0 | MIT; project-schema type generation. |
| esbuild | 0.27.1 | MIT; bundles validator helpers before runtime. |
| Playwright Test | 1.57.0 | Apache-2.0; optional browser/CI checks, no application runtime. |
| Prettier | 3.7.4 | MIT; formatting. |
| React type declarations | @types/react 19.3.4 / @types/react-dom 19.3.0 | MIT; development declarations. |

Exact registry URLs and integrity checksums are in package-lock.json; the portable and desktop Rust graphs are in their respective Cargo.lock files. [Machine-readable scaffold inventory](evidence/scaffold-dependencies.json) records installed Node manifest license metadata and the portable Rust graph. Those metadata are an inventory aid, not replacement license text. Preserve upstream license notices when packaging a release; final distribution/SBOM/license-file assembly remains a #24 gate. Desktop transitive dependencies are resolved by its lockfile. The #3 graph compiled in hosted Windows CI run 50662297552; the full license audit, native runtime and later-revision compilation evidence remain separate gates. No claim of redistribution approval for a final desktop installer is made.

Primary upstream project/license locations: [Rust](https://github.com/rust-lang/rust), [serde](https://github.com/serde-rs/serde), [serde_json](https://github.com/serde-rs/json), [tiny_http](https://github.com/tiny-http/tiny-http), [React](https://github.com/facebook/react), [Tauri](https://github.com/tauri-apps/tauri), [TypeScript](https://github.com/microsoft/TypeScript), [Vite](https://github.com/vitejs/vite), [AJV](https://github.com/ajv-validator/ajv), [json-schema-to-typescript](https://github.com/bcherny/json-schema-to-typescript), [esbuild](https://github.com/evanw/esbuild), [Prettier](https://github.com/prettier/prettier).

[Third-party notices](../THIRD_PARTY_NOTICES.md) and checked-in MIT texts cover the helpers included in generated source. Generated validators contain bundled MIT-licensed AJV helpers from the selected installed package; types/validators are derived exclusively from our original JSON schemas. Development dependency downloads and CI network access are separate from the application's runtime policy. System fonts and CSS/SVG/text are used; no font service or CDN is contacted at runtime.

Issue #4 adds only the original GPL-3.0-only workspace crate `sc-mfd-policy` (0.1.0), using the existing serde/serde_json/domain dependencies and Rust standard-library synchronization. Both Rust lockfiles include that path dependency; no new registry/network/media/cryptography dependency was added. The machine-readable portable inventory includes it. Hosted #3 Windows compilation has since passed (run 50662297552); that does not imply an audit of desktop transitive licenses or acceptance of later revisions.

## Issue #29 transport correction

The portable HTTP host replaces tiny_http 0.12.0 with the server-only stack above after a reproduced reader-scheduling stall. [ADR-0004](decisions/ADR-0004-bounded-loopback-http.md) records the causal control, finite resource limits and unchanged data boundaries. [Pinned graph/features/checksums](evidence/http-transport-2026-12-21.json) and the refreshed portable inventory describe all resolved packages, including target-specific packages that may not be linked. Exact direct upstream MIT license texts are preserved under `licenses/`; [notices](../THIRD_PARTY_NOTICES.md) link them. No fork, game artifact, runtime asset download or outbound HTTP client is added. Native desktop dependencies are unchanged. Registry/tool provisioning remains separate from offline application runtime. Full binary/transitive-license assembly and process tracing remain pending #24/#25.

Issue #6 adds original GPL-3.0-only `sc-mfd-overlay` and enables Tauri's existing `tray-icon` feature. The optional Windows-only Rust dependency `tauri-plugin-global-shortcut` is pinned to 2.3.1 (MIT OR Apache-2.0), bringing `global-hotkey` 0.7.0 (MIT OR Apache-2.0). Their exact installed crate sources/licenses and pinned Tauri 2.13.0 APIs were inspected. Selected MIT texts are preserved under licenses; no upstream implementation source was copied into our own source. The [lock-addition inventory](evidence/overlay-dependencies.json) records checksums and target-graph additions. Windows locking includes unused Linux/macOS support packages; it does not imply those platforms were validated. Full installer/transitive-license/SBOM assembly remains #24's gate. No shortcut JavaScript permission/package, networking or new external runtime asset is added.

## Issue #24 portable preview assembly

The finite preview pipeline supersedes the earlier pending-assembly statements only for its unsigned SIM test artifacts. It collects the Windows target's reachable native graph, installed locked npm registry packages and actual applicable LICENSE/COPYING/NOTICE files into each distribution. Missing license text fails packaging. `release/license-overrides.json` records reviewed omissions in published crate archives with exact upstream revisions and preserved texts. The Microsoft loader static library is verified against SDK 1.0.3800.47; its separate SDK notices are bundled. Toolchain copyright/license inventories and standard-library source are included. No new application runtime dependency is added.

The separate source asset vendors both Cargo lockfiles, snapshots installed npm packages without workspace symlinks/caches, and includes preferred-source archives for bundled frontend packages pinned by `release/frontend-sources.json`. `build-info.json` and notice inventories record exact source commit/tree, selected package versions and digests. This is source/provenance evidence, not a complete operating-system/toolchain image, legal clearance, code signature or byte-for-byte reproducibility claim. [PREVIEW_BUILD.md](PREVIEW_BUILD.md) documents contents and rebuilding. Windows source/package validation must pass in the actual release run; full-process privacy, runtime/hardware, broader installer/update and CIG artifact-distribution gates stay open.

## Issue #32 local contacts

Adds original GPL-3.0-only `sc-mfd-contacts`, rusqlite 0.44.0 (MIT, default features off; bundled SQLite and limits), libsqlite3-sys 0.41.0 (MIT wrapper; SQLite 3.55.0 public-domain C amalgamation), and tempfile 3.27.0 (MIT OR Apache-2.0) for bounded private crash-recovery scratch. No extension-loading, SQLCipher or network feature is enabled. Pinned source revisions, installed notice hashes and C amalgamation digest are in [contacts evidence](evidence/contacts-dependencies.json). Direct license texts and SQLite disclaimer are preserved under licenses/CONTACTS-*. Both locked graphs and the release workflow inventory include transitive sources/notices; actual Windows package CI remains required. These are local filesystem/database dependencies; no external transport was introduced.
