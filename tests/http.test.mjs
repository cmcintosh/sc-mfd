import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { request } from "node:http";
import validate from "../packages/contracts/src/validate-state.mjs";

async function start() {
  const executable =
    process.platform === "win32"
      ? "target/debug/sc-mfd-hub.exe"
      : "target/debug/sc-mfd-hub";
  const processHandle = spawn(
    executable,
    ["--port", "0", "--assets", "apps/web/dist"],
    { stdio: ["ignore", "pipe", "pipe"] },
  );
  let output = "",
    errors = "";
  processHandle.stderr.on("data", (data) => {
    errors += data;
  });
  processHandle.stdout.on("data", (data) => {
    output += data;
  });
  for (let i = 0; i < 100; i++) {
    if (processHandle.exitCode !== null)
      throw new Error(`Host exited: ${errors}`);
    const url = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    if (url) return { processHandle, url };
    await delay(30);
  }
  processHandle.kill();
  throw new Error(`Host readiness timeout: ${errors}`);
}
function raw(url, path, headers = {}, method = "GET") {
  return new Promise((resolve, reject) => {
    const req = request(new URL(url), { path, method, headers }, (res) => {
      let body = "";
      res.on("data", (v) => {
        body += v;
      });
      res.on("end", () =>
        resolve({ status: res.statusCode, headers: res.headers, body }),
      );
    });
    req.on("error", reject);
    req.end();
  });
}
test("actual Rust HTTP server serves bundled UI and synthetic state, fails closed at boundaries", async (t) => {
  const { processHandle, url } = await start();
  t.after(async () => {
    const exit = once(processHandle, "exit");
    processHandle.kill();
    await exit;
  });
  const page = await raw(url, "/");
  assert.equal(page.status, 200);
  assert.match(page.body, /<div id="root"/);
  assert.match(page.headers["content-security-policy"], /connect-src 'self'/);
  const list = await raw(url, "/sim/v1/scenarios");
  assert.equal(JSON.parse(list.body).length, 9);
  for (const scenario of JSON.parse(list.body)) {
    const response = await raw(url, `/sim/v1/frame/${scenario}/0`);
    assert.equal(response.status, 200);
    assert.equal(validate(JSON.parse(response.body).state), true);
  }
  assert.deepEqual(
    JSON.parse((await raw(url, "/sim/v1/capabilities")).body).actions,
    [],
  );
  assert.equal((await raw(url, "/sim/v1/frame/live/0")).status, 404);
  assert.equal((await raw(url, "/sim/v1/frame/flight/9999")).status, 404);
  assert.equal((await raw(url, "/v1/actions", {}, "POST")).status, 403);
  assert.equal((await raw(url, "/sim/v1/actions", {}, "GET")).status, 403);
  assert.equal((await raw(url, "/sim/v1/scenarios", {}, "POST")).status, 405);
  assert.equal(
    (await raw(url, "/sim/v1/scenarios", { Host: "evil.invalid" })).status,
    403,
  );
  assert.equal(
    (await raw(url, "/sim/v1/scenarios", { Origin: "https://evil.invalid" }))
      .status,
    403,
  );
  assert.equal((await raw(url, "/../README.md")).status, 404);
  assert.equal((await raw(url, "/%2e%2e/README.md")).status, 404);
  assert.equal(
    (await raw(url, "/sim/v1/scenarios", { Origin: "null" })).status,
    403,
  );
  assert.equal(
    (await raw(url, "/sim/v1/scenarios")).headers[
      "access-control-allow-origin"
    ],
    undefined,
  );
});
