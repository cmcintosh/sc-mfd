# Build the exact preview source

The source asset accompanies the unsigned Windows SIM preview. Its root contains the exact `git archive` project tree identified by `build-info.json`, both Cargo lockfiles, frontend lock/build inputs, original fixtures and generated source. Additional folders contain:

- `vendor/` and `.cargo/config.toml`: exact Cargo registry sources from both locked graphs, including build dependencies and other locked targets. Both manifests are resolved with `cargo metadata --offline --locked` before publication.
- `npm-package-sources/node_modules/`: byte snapshots of installed, locked registry packages used by the Windows build, including tools and native platform packages. Local workspace links are omitted because their source is already in the project tree. Nested dependency roots are copied separately; caches, credentials and symlinks are refused.
- `preferred-frontend-sources/`: exact upstream source archives for React, React DOM, Scheduler and Tauri's frontend API when published package files are generated. `inventory.json` records upstream repositories, commits, package versions and archive hashes. Rust package manifests and `.cargo_vcs_info.json` identify upstream source URLs/revisions for vendored packages.
- `rust-standard-library-source/`: the selected toolchain's `rust-src` library sources. `release-license-notices/` preserves the toolchain copyright inventory and actual selected package LICENSE/COPYING/NOTICE texts. Inventory scope includes build tooling and does not imply every package is linked into the executable.

This includes dependency source inputs, not a complete operating-system/toolchain image. Provisioning Node/npm, Rust, Microsoft C++ tools and platform SDKs can require their official downloads and licenses. The source snapshots are for source availability and audit; this workflow does not claim byte-for-byte reproducibility, legal clearance or a signed executable. Upstream registry packages can contain generated files or build binaries; the bundled frontend's preferred source archives supply corresponding upstream inputs.

## Windows build

Use Windows 11 x64, Node 24.x/npm 11.x, the exact Rust version in `rust-toolchain.toml` (also recorded in `build-info.json`), Microsoft Visual Studio C++ Build Tools, Windows SDK and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/). WebView2 must be provisioned separately to run the result. No game files are needed.

From the extracted source root:

```powershell
# Install locked frontend/build tools from the registry, or provision them from
# the included snapshots in a controlled environment. This command needs network.
npm ci --ignore-scripts --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' }
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed' }
cargo metadata --offline --locked --format-version 1
if ($LASTEXITCODE -ne 0) { throw 'Root vendored graph failed' }
cargo metadata --offline --locked --format-version 1 --manifest-path apps/desktop/src-tauri/Cargo.toml --features custom-protocol --filter-platform x86_64-pc-windows-msvc
if ($LASTEXITCODE -ne 0) { throw 'Desktop vendored graph failed' }
npm run desktop:build
if ($LASTEXITCODE -ne 0) { throw 'Desktop build failed' }
```

The no-installer executable is `apps/desktop/src-tauri/target/release/sc-mfd-desktop.exe`. The desktop build uses locally bundled original React UI, generates its original placeholder icon from `build.rs`, uses `--locked` and creates no installer. No CIG game assets or original upstream overlay artwork are included. The browser host is a separate development option documented in `docs/DEVELOPMENT.md`.

## Distribution workflow

In the repository, review a PR changing `release/preview.json`. The read-only Windows job compiles the real executable, records npm version, prepares dependency notices and source inputs, verifies vendored metadata, creates/opens the ZIPs and verifies packaged executable/hash/inventory. Linux runs portable/browser checks. PR builds upload review artifacts but cannot publish releases. A merged manifest change on `main` builds the exact merge commit and permits a separate restricted publication job to upload the four fixed assets to a draft; only verified complete assets become a public prerelease. Existing versions fail closed rather than being overwritten. A failed draft needs maintainer inspection/removal before retrying the same version; use a new reviewed preview version for changed code.

No token, environment dump, cache, `.git`, `.validation`, workspace symlink or game/player data belongs in either archive. Build-time source downloads use pinned upstream commits. They are not application runtime network paths. The release does not sign code, install runtimes, modify firewall rules, add an updater or mark issue #6 runtime acceptance complete.
