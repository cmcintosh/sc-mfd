import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const exec = promisify(execFile);
const root = fileURLToPath(new URL("..", import.meta.url));
const artifacts = [
  "generated-contacts.ts",
  "generated-contacts-request.ts",
  "validate-contacts.mjs",
  "validate-contacts.d.mts",
  "validate-contacts-request.mjs",
  "validate-contacts-request.d.mts",
  "generated-state.ts",
  "generated-action-intent.ts",
  "validate-state.mjs",
  "validate-state.d.mts",
  "validate-action-intent.mjs",
  "validate-action-intent.d.mts",
  "generated-policy.ts",
  "validate-policy.mjs",
  "validate-policy.d.mts",
  "generated-shell.ts",
  "validate-shell.mjs",
  "validate-shell.d.mts",
];

test("Windows-style Git checkout preserves generated LF and strict drift checks", async () => {
  const scratch = join(root, ".validation");
  await mkdir(scratch, { recursive: true });
  const checkout = await mkdtemp(join(scratch, "generation-"));
  try {
    await mkdir(join(checkout, "packages/contracts/src"), { recursive: true });
    await mkdir(join(checkout, "licenses"));
    await writeFile(
      join(checkout, ".gitattributes"),
      await readFile(join(root, ".gitattributes")),
    );
    const paths = [
      "packages/contracts/state.schema.json",
      "packages/contracts/action-intent.schema.json",
      "packages/contracts/policy.schema.json",
      "packages/contracts/shell.schema.json",
      "packages/contracts/contacts.schema.json",
      "packages/contracts/contacts-request.schema.json",
      ...artifacts.map((name) => `packages/contracts/src/${name}`),
    ];
    for (const path of paths)
      await writeFile(join(checkout, path), await readFile(join(root, path)));
    const upstreamBytes = Buffer.from("Upstream license fixture\r\n\r\n");
    await writeFile(
      join(checkout, "licenses/upstream-test.txt"),
      upstreamBytes,
    );
    const git = (args) => exec("git", args, { cwd: checkout });
    await git(["init", "--quiet"]);
    await git(["config", "core.autocrlf", "true"]);
    await git(["add", "."]);
    await rm(join(checkout, "packages/contracts"), { recursive: true });
    await rm(join(checkout, "licenses"), { recursive: true });
    await git(["checkout-index", "--all"]);
    for (const path of paths)
      assert.deepEqual(
        await readFile(join(checkout, path)),
        await readFile(join(root, path)),
      );
    assert.deepEqual(
      await readFile(join(checkout, "licenses/upstream-test.txt")),
      upstreamBytes,
    );
    const check = () =>
      exec(
        process.execPath,
        [join(root, "tools/generate-contracts.mjs"), "--check"],
        { cwd: checkout },
      );
    await check();
    const target = join(checkout, "packages/contracts/src/generated-state.ts");
    const original = await readFile(target, "utf8");
    const edited = original.replace('mode: "simulator"', 'mode: "live"');
    assert.notEqual(edited, original);
    await writeFile(target, edited);
    await assert.rejects(check, (error) =>
      /Stale contract output/.test(error.stderr),
    );
    await writeFile(target, original.replaceAll("\n", "\r\n"));
    await assert.rejects(check, (error) =>
      /Stale contract output/.test(error.stderr),
    );
  } finally {
    await rm(checkout, { recursive: true, force: true });
  }
});
