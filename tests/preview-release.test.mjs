import assert from "node:assert/strict";
import {
  mkdtemp,
  mkdir,
  readFile,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  collectLicenses,
  inspectPe,
  reachablePackages,
  safeCopyTree,
  validatePreview,
} from "../tools/release/preview-lib.mjs";

test("preview rejects other publication repositories, versions and extra manifest inputs", () => {
  const manifest = {
    schemaVersion: 1,
    version: "v0.1.0-alpha.1",
    target: "x86_64-pc-windows-msvc",
    channel: "prerelease",
    repository: "cmcintosh/sc-mfd",
  };
  assert.equal(validatePreview(manifest), manifest);
  for (const changed of [
    { repository: "other/project" },
    { version: "v0.1.0; echo bad" },
    { version: "v0.1.0" },
    { target: "i686-pc-windows-msvc" },
    { extra: "unreviewed" },
  ])
    assert.throws(
      () => validatePreview({ ...manifest, ...changed }),
      /Invalid fixed preview/,
    );
});

test("portable executable must be a Windows x64 GUI PE and records its signing state", () => {
  const data = Buffer.alloc(512);
  data.write("MZ");
  data.writeUInt32LE(64, 0x3c);
  data.writeUInt32LE(0x4550, 64);
  data.writeUInt16LE(0x8664, 68);
  data.writeUInt16LE(0x20b, 88);
  data.writeUInt16LE(2, 156);
  assert.deepEqual(inspectPe(data), {
    machine: "AMD64",
    subsystem: "WINDOWS_GUI",
    authenticodePresent: false,
  });
  const consoleExe = Buffer.from(data);
  consoleExe.writeUInt16LE(3, 156);
  assert.throws(() => inspectPe(consoleExe), /GUI subsystem/);
  const x86 = Buffer.from(data);
  x86.writeUInt16LE(0x14c, 68);
  assert.throws(() => inspectPe(x86), /x64/);
  const corrupt = Buffer.from(data);
  corrupt.writeUInt32LE(0xfffffff0, 0x3c);
  assert.throws(() => inspectPe(corrupt), /offset/);
  data.writeUInt32LE(32, 88 + 112 + 8 * 4 + 4);
  assert.equal(inspectPe(data).authenticodePresent, true);
  assert.throws(() => inspectPe(Buffer.from("not an application")), /header/);
});

test("native notice inventory includes reachable build dependencies and rejects incomplete graphs", () => {
  const metadata = {
    resolve: {
      root: "app",
      nodes: [
        { id: "app", deps: [{ pkg: "build" }] },
        { id: "build", deps: [] },
      ],
    },
    packages: [{ id: "app" }, { id: "build" }, { id: "unused-target" }],
  };
  assert.deepEqual(
    reachablePackages(metadata).map((pkg) => pkg.id),
    ["app", "build"],
  );
  metadata.resolve.nodes.pop();
  assert.throws(() => reachablePackages(metadata), /Incomplete Cargo/);
});

test("source snapshots preserve bytes while refusing nested private paths and symlink roots", async (t) => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "sc-mfd-source-"));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const source = path.join(temp, "source");
  await mkdir(source);
  await writeFile(
    path.join(source, "LICENSE"),
    Buffer.from([0x41, 0x0d, 0x0a]),
  );
  await safeCopyTree(source, path.join(temp, "good"));
  assert.deepEqual(
    await readFile(path.join(temp, "good/LICENSE")),
    Buffer.from([0x41, 0x0d, 0x0a]),
  );
  await writeFile(path.join(source, ".npmrc"), "synthetic-private-marker");
  await assert.rejects(
    safeCopyTree(source, path.join(temp, "bad")),
    /Private\/cache/,
  );
  await rm(path.join(source, ".npmrc"));
  const link = path.join(temp, "linked");
  await symlink(
    source,
    link,
    process.platform === "win32" ? "junction" : "dir",
  );
  await assert.rejects(
    safeCopyTree(link, path.join(temp, "bad-link")),
    /symlink/,
  );
});

test("declared package license alone cannot produce a release notice inventory", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "sc-mfd-license-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, "release"));
  await writeFile(
    path.join(root, "release/license-overrides.json"),
    JSON.stringify({ crates: {}, sdk: {} }),
  );
  const pkg = path.join(root, "package");
  await mkdir(pkg);
  const metadata = {
    resolve: { root: "crate", nodes: [{ id: "crate", deps: [] }] },
    packages: [
      {
        id: "crate",
        name: "example",
        version: "1.0.0",
        source: "registry+example",
        manifest_path: path.join(pkg, "Cargo.toml"),
        license: "MIT",
      },
    ],
  };
  await assert.rejects(
    collectLicenses({
      root,
      output: path.join(root, "missing"),
      metadata,
      lock: { packages: {} },
    }),
    /Missing Cargo license text/,
  );
  const notice = "Synthetic fixture notice, not an upstream license.\r\n";
  await writeFile(path.join(pkg, "LICENSE"), notice);
  const inventory = await collectLicenses({
    root,
    output: path.join(root, "complete"),
    metadata,
    lock: { packages: {} },
  });
  assert.equal(inventory.crates.length, 1);
  assert.equal(
    await readFile(
      path.join(root, "complete", inventory.crates[0].notices[0].file),
      "utf8",
    ),
    notice,
  );
});
