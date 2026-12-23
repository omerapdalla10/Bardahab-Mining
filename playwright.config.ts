import { defineConfig, devices } from "@playwright/test";

// Uses the browsers already installed on the computer.
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  use: { baseURL: "http://localhost:3000" },
  projects: [
    { name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "edge", use: { ...devices["Desktop Edge"], channel: "msedge" } },
  ],
  webServer: {
    command: "node tests/e2e/server.mjs",
    url: "http://localhost:3000",
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
