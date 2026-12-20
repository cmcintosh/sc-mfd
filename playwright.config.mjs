import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.mjs",
  use: {
    baseURL: "http://127.0.0.1:47832",
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    command:
      "cargo run --locked -p sc-mfd-hub -- --port 47832 --assets apps/web/dist",
    url: "http://127.0.0.1:47832",
    reuseExistingServer: false,
  },
});
