import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://127.0.0.1:4174", ...devices["Desktop Chrome"] },
  webServer: {
    command: "npm run demo",
    url: "http://127.0.0.1:4174/api/health",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
