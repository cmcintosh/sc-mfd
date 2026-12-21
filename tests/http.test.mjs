import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { request } from "node:http";
import { createConnection } from "node:net";
import { mkdtemp, writeFile, mkdir, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import validatePolicy from "../packages/contracts/src/validate-policy.mjs";
import validate from "../packages/contracts/src/validate-state.mjs";

async function start(assets = "apps/web/dist") {
  const executable =
    process.platform === "win32"
      ? "target/debug/sc-mfd-hub.exe"
      : "target/debug/sc-mfd-hub";
  const processHandle = spawn(executable, ["--port", "0", "--assets", assets], {
    stdio: ["ignore", "pipe", "pipe"],
  });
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
function raw(url, path, headers = {}, method = "GET", body = undefined) {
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
    req.setTimeout(2000, () =>
      req.destroy(new Error("HTTP test request timed out")),
    );
    req.end(body);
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
  assert.match(page.headers["permissions-policy"], /microphone=\(\)/);
  let policy = JSON.parse((await raw(url, "/sim/v1/network")).body);
  assert.equal(validatePolicy(policy), true);
  assert.equal(policy.activeExternalConnections, 0);
  assert.equal(new Set(policy.capabilities.map((c) => c.capability)).size, 7);
  assert.ok(policy.capabilities.every((c) => !c.consented && !c.available));
  const canary = "synthetic-private-test-canary";
  for (const route of [
    "consent",
    "fetch",
    "peer",
    "microphone",
    "discord",
    "revoke",
  ]) {
    const denied = await raw(
      url,
      `/sim/v1/network/${route}?url=${canary}`,
      { "Content-Length": Buffer.byteLength(canary) },
      "POST",
      canary,
    );
    assert.equal(denied.status, 403);
    assert.deepEqual(JSON.parse(denied.body), {
      error: "transport_unavailable",
    });
  }
  assert.equal((await raw(url, "/sim/v1/network", {}, "POST")).status, 405);
  policy = JSON.parse((await raw(url, "/sim/v1/network")).body);
  assert.equal(validatePolicy(policy), true);
  assert.equal(policy.recentEvents.length, 6);
  assert.ok(
    policy.recentEvents.every(
      (e) => e.capability === null && e.result === "transport_unavailable",
    ),
  );
  assert.ok(!JSON.stringify(policy).includes(canary));
  assert.ok(policy.capabilities.every((c) => !c.consented && !c.available));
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

async function ownedHost(t, assets) {
  const host = await start(assets);
  t.after(async () => {
    if (host.processHandle.exitCode === null) {
      const exit = once(host.processHandle, "exit");
      host.processHandle.kill();
      await exit;
    }
  });
  return host;
}
async function within(promise, milliseconds, message) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), milliseconds);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
function connected(url) {
  const socket = createConnection({
    host: "127.0.0.1",
    port: Number(new URL(url).port),
  });
  let buffer = Buffer.alloc(0),
    failure = null;
  const replies = [];
  socket.on("data", (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    for (;;) {
      const end = buffer.indexOf("\r\n\r\n");
      if (end < 0) break;
      const header = buffer.subarray(0, end).toString("ascii");
      const length = Number(header.match(/content-length:\s*(\d+)/i)?.[1] ?? 0);
      if (buffer.length < end + 4 + length) break;
      replies.push({
        status: Number(header.match(/^HTTP\/1\.1 (\d+)/)?.[1]),
        header,
        body: buffer.subarray(end + 4, end + 4 + length).toString("utf8"),
      });
      buffer = buffer.subarray(end + 4 + length);
    }
  });
  socket.on("error", (error) => {
    failure = error;
  });
  const ready = once(socket, "connect");
  const closed = new Promise((resolve) => socket.once("close", resolve));
  return {
    socket,
    ready,
    closed,
    replies,
    async expectReplies(count, milliseconds = 1000) {
      const deadline = Date.now() + milliseconds;
      while (replies.length < count && Date.now() < deadline && !failure)
        await delay(5);
      assert.equal(
        replies.length,
        count,
        `Expected ${count} responses, got ${replies.length}; socket error: ${failure?.code ?? "none"}`,
      );
      return replies;
    },
  };
}
function frameRequest(url, connection = "keep-alive") {
  return `GET /sim/v1/frame/flight/0 HTTP/1.1\r\nHost: ${new URL(url).host}\r\nConnection: ${connection}\r\n\r\n`;
}

test("bursts of preconnected clients and pipelined requests cannot strand later frames", async (t) => {
  // Fresh accept bursts expose the old pool's queued-job/idle-worker accounting race.
  for (let run = 0; run < 5; run++) {
    const { url } = await ownedHost(t);
    const clients = Array.from({ length: 12 }, () => connected(url));
    t.after(() => clients.forEach((client) => client.socket.destroy()));
    await Promise.all(clients.map((client) => client.ready));
    await delay(80); // Every TCP connection is established before any request is sent.
    for (const client of clients) client.socket.write(frameRequest(url));
    await Promise.all(
      clients.map(async (client) => {
        const [reply] = await client.expectReplies(1);
        assert.equal(reply.status, 200);
        assert.equal(validate(JSON.parse(reply.body).state), true);
      }),
    );
    // Two requests on an existing keepalive connection retain response order.
    clients[0].socket.write(frameRequest(url) + frameRequest(url));
    const replies = await clients[0].expectReplies(3);
    assert.ok(replies.every((reply) => reply.status === 200));
    clients.forEach((client) => client.socket.destroy());
  }
});

test("idle, partial and disconnected clients preserve healthy frames and release bounded capacity", async (t) => {
  const { url } = await ownedHost(t);
  const clients = Array.from({ length: 24 }, () => connected(url));
  t.after(() => clients.forEach((client) => client.socket.destroy()));
  await Promise.all(clients.map((client) => client.ready));
  clients
    .slice(0, 8)
    .forEach((client) =>
      client.socket.write("GET /sim/v1/frame/flight/0 HTTP/1.1\r\nHost:"),
    );
  clients.slice(8, 12).forEach((client) => client.socket.destroy());
  assert.equal(
    (await raw(url, "/sim/v1/frame/flight/0", { Connection: "close" })).status,
    200,
  );
  // Fill the remaining slots after the disconnected clients have been observed.
  await delay(50);
  const extra = Array.from({ length: 12 }, () => connected(url));
  t.after(() => extra.forEach((client) => client.socket.destroy()));
  await Promise.all(extra.map((client) => client.ready));
  await delay(50);
  const overloaded = connected(url);
  t.after(() => overloaded.socket.destroy());
  await overloaded.ready.catch((error) => {
    if (!["ECONNRESET", "ECONNREFUSED"].includes(error.code)) throw error;
  });
  if (!overloaded.socket.destroyed) overloaded.socket.write(frameRequest(url));
  await within(
    overloaded.closed,
    1000,
    "Capacity refusal did not close the excess connection",
  );
  assert.equal(
    overloaded.replies.some((reply) => reply.status === 200),
    false,
  );
  // The two-second header deadline reclaims slow/idle slots, without application retries.
  await within(
    Promise.all([...clients, ...extra].map((client) => client.closed)),
    3500,
    "Idle/partial connections were not reclaimed",
  );
  assert.equal((await raw(url, "/sim/v1/frame/flight/0")).status, 200);
  // A declared body is refused immediately; the handler never waits for missing bytes.
  const bodyClient = connected(url);
  t.after(() => bodyClient.socket.destroy());
  await bodyClient.ready;
  bodyClient.socket.write(
    `GET /sim/v1/scenarios HTTP/1.1\r\nHost: ${new URL(url).host}\r\nContent-Length: 1000000\r\n\r\n`,
  );
  assert.equal((await bodyClient.expectReplies(1))[0].status, 400);
  assert.equal((await raw(url, "/sim/v1/frame/flight/0")).status, 200);
});

test("HTTP parser bounds and ambiguous origins fail closed while preloaded assets stay immutable", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "sc-mfd-http-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const assets = join(directory, "assets");
  await mkdir(assets);
  await writeFile(join(assets, "index.html"), '<div id="root"></div>');
  await writeFile(join(assets, "test.js"), "const revision = 1;");
  await writeFile(join(directory, "outside.svg"), "synthetic-outside-canary");
  if (process.platform !== "win32")
    await symlink(join(directory, "outside.svg"), join(assets, "leak.svg"));
  const { url } = await ownedHost(t, assets);
  await writeFile(join(assets, "test.js"), "const revision = 2;");
  assert.equal((await raw(url, "/test.js")).body, "const revision = 1;");
  assert.equal((await raw(url, "/leak.svg")).status, 404);
  assert.equal((await raw(url, "/../outside.svg")).status, 404);
  const cases = [
    `GET /sim/v1/scenarios HTTP/1.1\r\nHost: ${new URL(url).host}\r\nHost: evil.invalid\r\n\r\n`,
    `GET /sim/v1/scenarios HTTP/1.1\r\nHost: ${new URL(url).host}\r\nOrigin: http://${new URL(url).host}\r\nOrigin: https://evil.invalid\r\n\r\n`,
    `GET http://evil.invalid/sim/v1/scenarios HTTP/1.1\r\nHost: ${new URL(url).host}\r\n\r\n`,
    `GET /sim/v1/scenarios HTTP/1.1\r\nHost: ${new URL(url).host}\r\nX-Fill: ${"a".repeat(17000)}\r\n\r\n`,
    `GET /sim/v1/scenarios HTTP/1.1\r\nHost: ${new URL(url).host}\r\n${Array.from({ length: 70 }, (_, i) => `X-${i}: value\r\n`).join("")}\r\n`,
  ];
  for (const request of cases) {
    const client = connected(url);
    t.after(() => client.socket.destroy());
    await client.ready;
    client.socket.write(request);
    const [reply] = await client.expectReplies(1);
    assert.ok(reply.status >= 400);
    assert.ok(!reply.body.includes("synthetic-outside-canary"));
  }
  assert.equal((await raw(url, "/sim/v1/frame/flight/0")).status, 200);
});

test("startup refuses oversized files, total asset bytes and excessive directory entries before listening", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "sc-mfd-asset-bounds-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const cases = [
    [
      "file",
      async (directory) =>
        writeFile(
          join(directory, "large.js"),
          Buffer.alloc(4 * 1024 * 1024 + 1),
        ),
      /asset byte limit/,
    ],
    [
      "total",
      async (directory) => {
        for (let i = 0; i < 5; i++)
          await writeFile(
            join(directory, `${i}.js`),
            Buffer.alloc(3.5 * 1024 * 1024),
          );
      },
      /asset byte limit/,
    ],
    [
      "entries",
      async (directory) => {
        await Promise.all(
          Array.from({ length: 128 }, (_, i) =>
            writeFile(join(directory, `${i}.js`), ""),
          ),
        );
      },
      /asset entry limit/,
    ],
  ];
  for (const [name, prepare, expected] of cases) {
    const directory = join(root, name);
    await mkdir(directory);
    await writeFile(join(directory, "index.html"), '<div id="root"></div>');
    await prepare(directory);
    const executable =
      process.platform === "win32"
        ? "target/debug/sc-mfd-hub.exe"
        : "target/debug/sc-mfd-hub";
    const child = spawn(executable, ["--port", "0", "--assets", directory]);
    let stdout = "",
      stderr = "";
    child.stdout.on("data", (value) => (stdout += value));
    child.stderr.on("data", (value) => (stderr += value));
    t.after(() => {
      if (child.exitCode === null) child.kill();
    });
    const [code] = await within(
      once(child, "exit"),
      3000,
      "Oversized asset startup did not fail promptly",
    );
    assert.notEqual(code, 0);
    assert.match(stderr, expected);
    assert.ok(!stdout.includes("SIMULATOR http://"));
  }
});

test("active keepalive connections retire at the lifetime bound without blocking new clients", async (t) => {
  const { url } = await ownedHost(t);
  const client = connected(url);
  t.after(() => client.socket.destroy());
  await client.ready;
  const started = Date.now();
  client.socket.write(frameRequest(url));
  await client.expectReplies(1);
  // Continue through the observed closure, so idle/header expiry cannot make this pass.
  const pinger = setInterval(() => {
    if (!client.socket.destroyed) client.socket.write(frameRequest(url));
  }, 250);
  try {
    await within(
      client.closed,
      32500,
      "Active connection outlived its bounded lifetime",
    );
  } finally {
    clearInterval(pinger);
  }
  assert.ok(
    Date.now() - started >= 29500,
    "Connection closed before its expected lifetime",
  );
  assert.ok(
    client.replies.length >= 100,
    "Connection did not remain active through the test",
  );
  assert.equal((await raw(url, "/sim/v1/frame/flight/0")).status, 200);
});
