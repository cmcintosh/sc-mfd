import { cp, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  collectLicenses,
  inspectPe,
  readJson,
  run,
  safeCopyTree,
  sha256,
  validatePreview,
  writeJson,
} from "./preview-lib.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));
const output = path.join(root, ".validation/preview-release");
const config = validatePreview(
  await readJson(path.join(root, "release/preview.json")),
);
if (process.platform !== "win32")
  throw new Error("Production packaging must use the Windows build job");
const commit = run("git", ["rev-parse", "HEAD"], root);
const tree = run("git", ["rev-parse", "HEAD^{tree}"], root);
if (
  !/^[a-f0-9]{40}$/.test(commit) ||
  !/^[a-f0-9]{40}$/.test(tree) ||
  process.env.GITHUB_SHA !== commit
)
  throw new Error("Build/checkout commit mismatch");
if (run("git", ["status", "--porcelain", "--untracked-files=normal"], root))
  throw new Error("Refusing dirty source tree");
if (!/^\d+\.\d+\.\d+$/.test(process.env.SC_MFD_NPM_VERSION ?? ""))
  throw new Error("Missing workflow-recorded npm version");
await mkdir(path.dirname(output), { recursive: true });
await mkdir(output, { recursive: false });
const base = `sc-mfd-${config.version}`;
const portableFolder = `SC-MFD-${config.version}-windows-x64`;
const portable = path.join(output, portableFolder),
  sourceFolder = `${base}-source`,
  source = path.join(output, sourceFolder);
await mkdir(portable);
await mkdir(source);
const exe = path.join(
  root,
  "apps/desktop/src-tauri/target/release/sc-mfd-desktop.exe",
);
const executable = await readFile(exe),
  pe = inspectPe(executable);
if (pe.authenticodePresent)
  throw new Error(
    "Unexpected signing state; this pipeline is explicitly unsigned",
  );
await writeFile(path.join(portable, "SC-MFD.exe"), executable);
await cp(path.join(root, "LICENSE"), path.join(portable, "LICENSE"));
await cp(
  path.join(root, "THIRD_PARTY_NOTICES.md"),
  path.join(portable, "THIRD_PARTY_NOTICES.md"),
);
await cp(
  path.join(root, "docs/TESTING_PREVIEW.md"),
  path.join(portable, "README-FIRST.md"),
);
await cp(
  path.join(root, "docs/OVERLAY_VALIDATION.md"),
  path.join(portable, "OVERLAY_VALIDATION.md"),
);
await cp(
  path.join(root, "docs/POLICY_VALIDATION.md"),
  path.join(portable, "POLICY_VALIDATION.md"),
);
await cp(
  path.join(root, "docs/CONTACTS_STORAGE.md"),
  path.join(portable, "CONTACTS_STORAGE.md"),
);
await safeCopyTree(
  path.join(root, "licenses"),
  path.join(portable, "licenses/project"),
);
const metadata = JSON.parse(
  run(
    "cargo",
    [
      "metadata",
      "--locked",
      "--format-version",
      "1",
      "--filter-platform",
      config.target,
      "--manifest-path",
      "apps/desktop/src-tauri/Cargo.toml",
      "--features",
      "custom-protocol",
    ],
    root,
  ),
);
const lock = await readJson(path.join(root, "package-lock.json"));
const inventory = await collectLicenses({
  root,
  output: path.join(portable, "licenses/dependencies"),
  metadata,
  lock,
});

// git archive includes only committed project sources. Dependency inputs are separate exact snapshots.
const archive = path.join(output, "project-source.tar");
run("git", ["archive", "--format=tar", "--output", archive, commit], root);
run("tar", ["-xf", archive, "-C", source], root);
const vendorConfig = run(
  "cargo",
  [
    "vendor",
    "--locked",
    "--versioned-dirs",
    "--sync",
    "apps/desktop/src-tauri/Cargo.toml",
    path.join(source, "vendor"),
  ],
  root,
);
if (!vendorConfig.includes("vendored-sources"))
  throw new Error("Cargo vendor did not produce source configuration");
await mkdir(path.join(source, ".cargo"), { recursive: true });
await writeFile(
  path.join(source, ".cargo/config.toml"),
  '[source.crates-io]\nreplace-with = "vendored-sources"\n[source.vendored-sources]\ndirectory = "vendor"\n',
);
// Verify the complete vendored graph resolves without registry access from both manifests.
run(
  "cargo",
  ["metadata", "--offline", "--locked", "--format-version", "1"],
  source,
);
run(
  "cargo",
  [
    "metadata",
    "--offline",
    "--locked",
    "--format-version",
    "1",
    "--manifest-path",
    "apps/desktop/src-tauri/Cargo.toml",
    "--features",
    "custom-protocol",
    "--filter-platform",
    config.target,
  ],
  source,
);
const npmSnapshot = path.join(source, "npm-package-sources");
for (const [directory, entry] of Object.entries(lock.packages).sort()) {
  if (!directory.startsWith("node_modules/") || entry.link) continue;
  const packageRoot = path.join(root, directory);
  try {
    await stat(packageRoot);
  } catch (error) {
    if (error.code === "ENOENT" && entry.optional) continue;
    throw error;
  }
  await safeCopyTree(packageRoot, path.join(npmSnapshot, directory), {
    skip: ["node_modules"],
  });
}
const frontendSources = await readJson(
  path.join(root, "release/frontend-sources.json"),
);
const preferred = path.join(source, "preferred-frontend-sources");
await mkdir(preferred);
const frontend = [];
for (const item of frontendSources.archives) {
  if (
    !/^[a-f0-9]{40}$/.test(item.commit) ||
    !["react/react", "tauri-apps/tauri"].includes(item.repository) ||
    !/^[a-z0-9.-]+$/.test(item.name)
  )
    throw new Error("Unapproved preferred source archive");
  for (const [name, version] of Object.entries(item.packages)) {
    if (
      (await readJson(path.join(root, "node_modules", name, "package.json")))
        .version !== version
    )
      throw new Error("Preferred source version mismatch");
  }
  const filename = `${item.name}-${item.commit}.tar.gz`,
    destination = path.join(preferred, filename);
  const url = `https://codeload.github.com/${item.repository}/tar.gz/${item.commit}`;
  const args = [
    "--fail",
    "--silent",
    "--show-error",
    "--location",
    "--proto",
    "=https",
    "--max-time",
    "180",
    "--output",
    destination,
    url,
  ];
  if (process.env.SSL_CERT_FILE)
    args.unshift("--cacert", process.env.SSL_CERT_FILE);
  run("curl.exe", args, root);
  const bytes = await readFile(destination);
  if (!bytes.length || bytes.length > 150 * 1024 * 1024)
    throw new Error("Invalid preferred source archive size");
  const names = run("tar", ["-tzf", destination], root).split(/\r?\n/);
  if (
    !names.length ||
    names.some(
      (name) =>
        name.startsWith("/") ||
        name.split("/").includes("..") ||
        !name.split("/")[0].endsWith(item.commit),
    )
  )
    throw new Error("Preferred source archive root mismatch");
  frontend.push({
    ...item,
    url,
    file: `preferred-frontend-sources/${filename}`,
    sha256: sha256(bytes),
  });
}
await writeJson(
  path.join(source, "preferred-frontend-sources/inventory.json"),
  frontend,
);

const sysroot = run("rustc", ["--print", "sysroot"], root);
await safeCopyTree(
  path.join(sysroot, "share/doc/rust/licenses"),
  path.join(portable, "licenses/rust-toolchain"),
);
for (const name of ["COPYRIGHT.html", "COPYRIGHT-library.html"])
  await cp(
    path.join(sysroot, "share/doc/rust", name),
    path.join(portable, "licenses/rust-toolchain", name),
  );
await safeCopyTree(
  path.join(sysroot, "lib/rustlib/src/rust/library"),
  path.join(source, "rust-standard-library-source"),
);
await safeCopyTree(
  path.join(portable, "licenses"),
  path.join(source, "release-license-notices"),
);
await cp(
  path.join(root, "docs/PREVIEW_BUILD.md"),
  path.join(source, "BUILD-THIS-SOURCE.md"),
);

const info = {
  schemaVersion: 1,
  release: config.version,
  appVersion: (
    await readJson(path.join(root, "apps/desktop/src-tauri/tauri.conf.json"))
  ).version,
  repository: config.repository,
  commit,
  tree,
  target: config.target,
  channel: config.channel,
  unsigned: true,
  buildRun: `https://github.com/${config.repository}/actions/runs/${process.env.GITHUB_RUN_ID}`,
  toolchain: {
    rustc: run("rustc", ["--version"], root),
    cargo: run("cargo", ["--version"], root),
    node: process.version,
    npm: process.env.SC_MFD_NPM_VERSION,
  },
  executable: {
    file: "SC-MFD.exe",
    bytes: executable.length,
    sha256: sha256(executable),
    ...pe,
  },
  packages: {
    nativeIncludingBuild: inventory.crates.length,
    installedNpmIncludingBuild: inventory.npm.length,
  },
  source: {
    repositoryArchive: "git archive at commit",
    rust: "cargo vendor --locked --sync for both lockfiles",
    npm: "installed locked registry package snapshots plus pinned preferred source archives for bundled frontend",
    frontend,
  },
  runtimePrerequisites: [
    "Windows 11 x64",
    "Microsoft Edge WebView2 Evergreen Runtime installed separately",
    "Microsoft Visual C++ 2015–2022 x64 runtime if Windows reports a missing VCRUNTIME/MSVCP DLL",
  ],
  acceptance: {
    buildAndPackageChecks: "workflow",
    nativeGameFocusDpiTouchPerformance: "NOT_RUN",
    fullProcessEgress: "NOT_RUN",
  },
};
await writeJson(path.join(portable, "build-info.json"), info);
await writeJson(path.join(source, "build-info.json"), info);
await writeJson(path.join(output, "package-plan.json"), {
  ...config,
  portableFolder,
  sourceFolder,
  portableZip: `${base}-windows-x64.zip`,
  sourceZip: `${base}-source.zip`,
  info,
});
console.log(
  `Prepared ${config.version}: ${inventory.crates.length} native graph packages and ${inventory.npm.length} npm packages; no credentials or private source paths recorded.`,
);
