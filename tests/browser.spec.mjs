import { test, expect } from "@playwright/test";

test("shared cockpit renders synthetic scenarios and requests only its local origin", async ({
  page,
}, testInfo) => {
  const started = Date.now(),
    trace = [],
    pending = new Set();
  const localPath = (raw) => {
    const url = new URL(raw);
    return url.origin === "http://127.0.0.1:47832"
      ? url.pathname
      : "nonlocal-redacted";
  };
  const record = (kind, request, extra = {}) => {
    if (trace.length < 150)
      trace.push({
        ms: Date.now() - started,
        kind,
        path: localPath(request.url()),
        ...extra,
      });
  };
  page.on("request", (request) => {
    pending.add(request);
    record("request", request);
  });
  page.on("response", (response) =>
    record("response", response.request(), { status: response.status() }),
  );
  page.on("requestfinished", (request) => {
    pending.delete(request);
    record("finished", request);
  });
  page.on("requestfailed", (request) => {
    pending.delete(request);
    record("failed", request, { error: request.failure()?.errorText });
  });
  page.on("pageerror", (error) =>
    trace.push({
      ms: Date.now() - started,
      kind: "pageerror",
      error: error.message,
    }),
  );
  try {
    const exceptions = [],
      destinations = [];
    page.on("pageerror", (e) => exceptions.push(e.message));
    page.on("request", (request) =>
      destinations.push(new URL(request.url()).origin),
    );
    await page.goto("/");
    await expect(page.getByText("SIM • SYNTHETIC DATA")).toBeVisible();
    await expect(page.locator(".status")).toContainText("simulator");
    await expect(
      page.locator(".instrument").filter({
        has: page.getByRole("heading", { name: "Velocity", exact: true }),
      }),
    ).toContainText("0");
    await expect(page.locator("dl")).toContainText("ON");
    await page.getByRole("button", { name: "Next frame" }).click();
    await expect(page.locator("dl")).toContainText("OFF");
    await page.getByLabel("Scenario", { exact: true }).selectOption("quantum");
    await expect(
      page.locator(".instrument").filter({
        has: page.getByRole("heading", { name: "Altitude", exact: true }),
      }),
    ).toContainText("unavailable");
    await page.getByLabel("Scenario", { exact: true }).selectOption("stale");
    await page.getByRole("button", { name: "Next frame" }).click();
    await expect(page.locator(".status")).toContainText("stale");
    await page.getByLabel("Scenario", { exact: true }).selectOption("menu");
    await expect(page.locator("dl")).toContainText("UNKNOWN");
    await expect(
      page.getByRole("button", {
        name: "Game controls unavailable in simulator",
      }),
    ).toBeDisabled();
    await page.getByText("Connections and privacy", { exact: true }).click();
    await expect(page.locator(".network-panel")).toContainText(
      "Active external connections: 0",
    );
    await expect(page.locator(".network-panel li")).toHaveCount(7);
    await expect(page.locator(".network-panel")).toContainText(
      "microphone: off · unavailable",
    );
    await expect(
      page.locator(".network-panel button, .network-panel input"),
    ).toHaveCount(0);
    expect(exceptions).toEqual([]);
    expect(destinations.length).toBeGreaterThan(1);
    expect(
      destinations.every((origin) => origin === "http://127.0.0.1:47832"),
    ).toBe(true);
  } catch (error) {
    const diagnostics = {
      events: trace,
      pending: [...pending].map((request) => localPath(request.url())),
    };
    await testInfo.attach("synthetic-first-load-network", {
      body: JSON.stringify(diagnostics, null, 2),
      contentType: "application/json",
    });
    console.error("First-load diagnostics", JSON.stringify(diagnostics));
    throw error;
  }
});

test("phone layout fits the viewport with readable interaction targets", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByText("SIM • SYNTHETIC DATA")).toBeVisible();
  await page.getByText("Connections and privacy", { exact: true }).click();
  await expect(page.locator(".network-panel")).toContainText(
    "External services are unavailable",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(
    (await page.getByLabel("Scenario", { exact: true }).boundingBox()).height,
  ).toBeGreaterThanOrEqual(44);
});

test("browser shell preview has an honest fallback and clears temporary text on mode changes", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Windows overlay experiment", { exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Show passive overlay", exact: true }),
  ).toBeDisabled();
  await page.getByRole("link", { name: "Open the visual preview" }).click();
  await expect(
    page.getByText(
      "Visual preview · native focus, transparency and click-through are unavailable here.",
    ),
  ).toBeVisible();
  await page.getByLabel("Preview mode").selectOption("text");
  await page
    .getByLabel("Temporary typing test")
    .fill("synthetic temporary note");
  await page.getByLabel("Preview mode").selectOption("passive");
  await expect(page.getByLabel("Temporary typing test")).toHaveCount(0);
  await page.getByLabel("Preview mode").selectOption("text");
  await expect(page.getByLabel("Temporary typing test")).toHaveValue("");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("link", { name: "Return to simulator" }).click();
  await expect(
    page.getByRole("heading", { name: "Cockpit simulator" }),
  ).toBeVisible();
});

async function mockNative(
  page,
  {
    unavailable = false,
    delayedPoll = false,
    firstStatusFails = false,
    initialMode = "hidden",
  } = {},
) {
  await page.addInitScript(
    ({ unavailable, delayedPoll, firstStatusFails, initialMode }) => {
      const snapshot = {
        protocolVersion: 1,
        revision: 1,
        available: !unavailable,
        mode: initialMode,
        animation: false,
        trayAvailable: !unavailable,
        shortcut: "off",
        leaseRemainingMs: initialMode === "text" ? 30000 : 0,
        error: null,
      };
      window.shellTest = { polls: 0, actions: 0, releaseStale: null, snapshot };
      window.__TAURI_INTERNALS__ = {
        invoke: async (command, args) => {
          if (command === "overlay_status") {
            const count = ++window.shellTest.polls;
            if (firstStatusFails && count === 1)
              throw new Error("synthetic status outage");
            if (delayedPoll && count === 2)
              return new Promise((resolve) => {
                window.shellTest.releaseStale = () =>
                  resolve({ ...snapshot, mode: "hidden" });
              });
            if (delayedPoll && count > 2) return new Promise(() => {});
            return { ...snapshot };
          }
          if (command === "overlay_action") {
            ++window.shellTest.actions;
            if (unavailable) throw new Error("native unavailable");
            if (args.request.action === "show_passive")
              snapshot.mode = "passive";
            return { ...snapshot };
          }
          if (command === "sim_frame")
            return (
              await fetch(`/sim/v1/frame/${args.scenario}/${args.index}`)
            ).json();
          if (command === "policy_snapshot")
            return (await fetch("/sim/v1/network")).json();
          throw new Error("unsupported synthetic IPC command");
        },
      };
    },
    { unavailable, delayedPoll, firstStatusFails, initialMode },
  );
}

test("unavailable native-like shell keeps a return route and never sends preview actions", async ({
  page,
}) => {
  await mockNative(page, { unavailable: true });
  await page.goto("/");
  await page.getByText("Windows overlay experiment", { exact: true }).click();
  await page.getByRole("link", { name: "Open the visual preview" }).click();
  await expect(
    page.getByRole("link", { name: "Return to simulator" }),
  ).toBeVisible();
  await page.getByLabel("Preview mode").selectOption("text");
  await page
    .getByLabel("Temporary typing test")
    .fill("synthetic local preview");
  await expect(
    page.getByRole("button", { name: "Finish and hide" }),
  ).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Move panel" })).toHaveCount(0);
  expect(await page.evaluate(() => window.shellTest.actions)).toBe(0);
  await page.getByRole("link", { name: "Return to simulator" }).click();
  await expect(
    page.getByRole("heading", { name: "Cockpit simulator" }),
  ).toBeVisible();
});

test("shell polling recovers after an outage", async ({ page }) => {
  await mockNative(page, { firstStatusFails: true });
  await page.goto("/");
  await page.getByText("Windows overlay experiment", { exact: true }).click();
  await expect(page.locator(".shell-status")).toContainText("Overlay: hidden");
  await expect(page.locator(".shell-panel [role=alert]")).toHaveCount(0);
});

test("stale shell polls cannot replace a later action result", async ({
  page,
}) => {
  await mockNative(page, { delayedPoll: true });
  await page.goto("/");
  await page.getByText("Windows overlay experiment", { exact: true }).click();
  await page.waitForFunction(() => window.shellTest.releaseStale !== null);
  await page
    .getByRole("button", { name: "Show passive overlay", exact: true })
    .click();
  await expect(page.locator(".shell-status")).toContainText("Overlay: passive");
  await page.evaluate(async () => {
    window.shellTest.releaseStale();
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
  });
  expect(await page.locator(".shell-status").innerText()).toContain(
    "Overlay: passive",
  );
});

test("native-like text preview fits the finite window and new leases clear temporary input", async ({
  page,
}) => {
  await mockNative(page, { initialMode: "text" });
  await page.setViewportSize({ width: 460, height: 320 });
  await page.goto("/#overlay");
  await expect(
    page.getByRole("button", { name: "Finish and hide" }),
  ).toBeVisible();
  const typing = page.getByLabel("Temporary typing test");
  await typing.fill("synthetic text from previous lease");
  for (const label of ["Move panel", "Finish and hide"]) {
    const box = await page
      .getByRole("button", { name: label, exact: true })
      .boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(320);
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollHeight <= innerHeight,
    ),
  ).toBe(true);
  await page.evaluate(() => {
    window.shellTest.snapshot.revision++;
  });
  await expect(typing).toHaveValue("");
  await page.screenshot({
    path: ".validation/issue6-overlay-native-like-460.png",
    fullPage: true,
  });
});
