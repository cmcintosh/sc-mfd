import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  cp,
  lstat,
  mkdir,
  readFile,
  readdir,
  realpath,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

export const sha256 = (bytes) =>
  createHash("sha256").update(bytes).digest("hex");
export const readJson = async (file) =>
  JSON.parse(await readFile(file, "utf8"));
export const writeJson = (file, value) =>
  writeFile(file, JSON.stringify(value, null, 2) + "\n");
export function run(command, args, cwd, options = {}) {
  return execFileSync(command, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
    ...options,
  }).trim();
}
export function validatePreview(value) {
  if (
    JSON.stringify(Object.keys(value).sort()) !==
      JSON.stringify([
        "channel",
        "repository",
        "schemaVersion",
        "target",
        "version",
      ]) ||
    value.schemaVersion !== 1 ||
    value.repository !== "cmcintosh/sc-mfd" ||
    value.target !== "x86_64-pc-windows-msvc" ||
    value.channel !== "prerelease" ||
    !/^v\d+\.\d+\.\d+-alpha\.\d+$/.test(value.version)
  )
    throw new Error("Invalid fixed preview manifest");
  return value;
}
export function inspectPe(data) {
  if (data.length < 512 || data.toString("ascii", 0, 2) !== "MZ")
    throw new Error("Missing DOS/PE header");
  const pe = data.readUInt32LE(0x3c);
  if (
    pe < 64 ||
    pe + 24 + 112 + 8 * 5 > data.length ||
    data.readUInt32LE(pe) !== 0x4550
  )
    throw new Error("Invalid PE signature/offset");
  if (
    data.readUInt16LE(pe + 4) !== 0x8664 ||
    data.readUInt16LE(pe + 24) !== 0x20b
  )
    throw new Error("Expected Windows x64 PE32+");
  const subsystem = data.readUInt16LE(pe + 24 + 68);
  if (subsystem !== 2) throw new Error("Expected Windows GUI subsystem");
  const certificateSize = data.readUInt32LE(pe + 24 + 112 + 8 * 4 + 4);
  return {
    machine: "AMD64",
    subsystem: "WINDOWS_GUI",
    authenticodePresent: certificateSize !== 0,
  };
}
export function reachablePackages(metadata) {
  const nodes = new Map(metadata.resolve.nodes.map((node) => [node.id, node]));
  const seen = new Set(),
    todo = [metadata.resolve.root];
  while (todo.length) {
    const id = todo.pop();
    if (seen.has(id)) continue;
    const node = nodes.get(id);
    if (!node) throw new Error("Incomplete Cargo resolve graph");
    seen.add(id);
    todo.push(...node.deps.map((dep) => dep.pkg));
  }
  return metadata.packages.filter((pkg) => seen.has(pkg.id));
}
const noticeName =
  /^(?:licen[cs]e|copying|notice)(?:[._ -]|$)|third.?party.*(?:licen[cs]e|notice)/i;
export async function licenseFiles(root, explicit) {
  const found = [];
  for (const name of await readdir(root)) {
    if (!noticeName.test(name)) continue;
    const file = path.join(root, name),
      info = await lstat(file);
    if (info.isFile()) found.push(file);
    if (info.isDirectory()) {
      for (const child of await readdir(file))
        if ((await lstat(path.join(file, child))).isFile())
          found.push(path.join(file, child));
    }
  }
  if (explicit) {
    const file = path.resolve(root, explicit),
      canonical = await realpath(file);
    if (!canonical.startsWith((await realpath(root)) + path.sep))
      throw new Error("License file escapes package");
    found.push(file);
  }
  return [...new Set(found)].sort();
}
export async function safeCopyTree(source, destination, { skip = [] } = {}) {
  if ((await lstat(source)).isSymbolicLink())
    throw new Error("Refusing source root symlink");
  const root = await realpath(source);
  async function copy(current, target) {
    const info = await lstat(current);
    if (info.isSymbolicLink())
      throw new Error(`Refusing source symlink: ${path.basename(current)}`);
    if (info.isDirectory()) {
      await mkdir(target, { recursive: true });
      for (const name of (await readdir(current)).sort()) {
        if (skip.includes(name)) continue;
        if (
          [
            ".git",
            ".validation",
            ".cache",
            ".npmrc",
            "credentials",
            "credentials.toml",
          ].includes(name)
        )
          throw new Error(`Private/cache path in source: ${name}`);
        const child = path.join(current, name);
        if (!(await realpath(child)).startsWith(root + path.sep))
          throw new Error("Source path escapes root");
        await copy(child, path.join(target, name));
      }
    } else if (info.isFile()) {
      await cp(current, target, { force: false, errorOnExist: true });
    } else throw new Error("Unsupported special source file");
  }
  await copy(root, destination);
}
export async function collectLicenses({ root, output, metadata, lock }) {
  await mkdir(output, { recursive: true });
  const overrides = await readJson(
    path.join(root, "release/license-overrides.json"),
  );
  const inventory = {
    schemaVersion: 1,
    scope:
      "Windows native reachable graph including build dependencies; installed locked npm registry packages including build tooling. Extras do not imply they are linked.",
    crates: [],
    npm: [],
    sdk: overrides.sdk,
  };
  async function preserve(files, directory) {
    await mkdir(directory, { recursive: true });
    const records = [];
    for (let index = 0; index < files.length; index++) {
      const source = files[index],
        bytes = await readFile(source);
      if (!bytes.length || bytes.length > 4 * 1024 * 1024)
        throw new Error("Missing/oversized license text");
      const name = `${index}-${path.basename(source)}`;
      await writeFile(path.join(directory, name), bytes);
      records.push({
        file: path
          .relative(output, path.join(directory, name))
          .split(path.sep)
          .join("/"),
        sha256: sha256(bytes),
      });
    }
    return records;
  }
  for (const pkg of reachablePackages(metadata).sort((a, b) =>
    a.id.localeCompare(b.id),
  )) {
    if (!pkg.source) {
      if (!pkg.name.startsWith("sc-mfd-"))
        throw new Error("Unknown first-party Cargo package");
      inventory.crates.push({
        name: pkg.name,
        version: pkg.version,
        license: "GPL-3.0-only",
        firstParty: true,
        notices: [{ file: "../../LICENSE" }],
      });
      continue;
    }
    if (!pkg.license && !pkg.license_file)
      throw new Error(`Missing Cargo license declaration: ${pkg.name}`);
    const packageRoot = path.dirname(pkg.manifest_path),
      key = `${pkg.name}@${pkg.version}`;
    let files = await licenseFiles(packageRoot, pkg.license_file);
    const override = overrides.crates[key];
    if (override)
      files.push(...override.files.map((file) => path.join(root, file)));
    if (!files.length) throw new Error(`Missing Cargo license text: ${key}`);
    let vcs = null;
    try {
      vcs = await readJson(path.join(packageRoot, ".cargo_vcs_info.json"));
    } catch {}
    inventory.crates.push({
      name: pkg.name,
      version: pkg.version,
      license: pkg.license,
      repository: pkg.repository,
      source: pkg.source,
      upstreamRevision: vcs?.git?.sha1 ?? null,
      pathInVcs: vcs?.path_in_vcs ?? null,
      override: override ?? null,
      notices: await preserve(files, path.join(output, "cargo", key)),
    });
    if (pkg.name === "webview2-com-sys") {
      const actual = sha256(
        await readFile(path.join(packageRoot, overrides.sdk.loaderPath)),
      );
      if (actual !== overrides.sdk.loaderSha256)
        throw new Error(
          "Microsoft SDK loader changed; review its license/provenance",
        );
    }
  }
  for (const [directory, entry] of Object.entries(lock.packages).sort()) {
    if (!directory.startsWith("node_modules/") || entry.link) continue;
    const packageRoot = path.join(root, directory);
    let pkg;
    try {
      pkg = await readJson(path.join(packageRoot, "package.json"));
    } catch (error) {
      if (error.code === "ENOENT" && entry.optional) continue;
      throw error;
    }
    if (pkg.version !== entry.version || !pkg.license)
      throw new Error(`Missing/mismatched npm license metadata: ${directory}`);
    let files = await licenseFiles(packageRoot),
      fallback = null;
    if (!files.length) {
      const parent = pkg.name.startsWith("@esbuild/")
        ? "esbuild"
        : pkg.name.startsWith("@rolldown/binding-")
          ? "rolldown"
          : pkg.name.startsWith("@tauri-apps/cli-")
            ? "@tauri-apps/cli"
            : null;
      if (!parent) throw new Error(`Missing npm license text: ${pkg.name}`);
      const owner = await readJson(
        path.join(root, "node_modules", parent, "package.json"),
      );
      if (owner.version !== pkg.version)
        throw new Error("Platform package license fallback version mismatch");
      files = await licenseFiles(path.join(root, "node_modules", parent));
      fallback = parent;
    }
    if (!files.length)
      throw new Error(`Missing npm parent license: ${pkg.name}`);
    const key = `${pkg.name.replaceAll("/", "_")}@${pkg.version}`;
    inventory.npm.push({
      name: pkg.name,
      version: pkg.version,
      license: pkg.license,
      integrity: entry.integrity,
      repository: pkg.repository ?? null,
      fallback,
      notices: await preserve(files, path.join(output, "npm", key)),
    });
  }
  await writeJson(path.join(output, "inventory.json"), inventory);
  return inventory;
}
