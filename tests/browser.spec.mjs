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
