import { defineConfig, devices } from "@playwright/test";

// Uses the browsers already installed on the computer. The tests have their own
// ports, so they can run while the development servers are up.
const WEB = "http://localhost:3100";
const API = "http://localhost:4100";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  use: { baseURL: WEB },
  projects: [
    { name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "edge", use: { ...devices["Desktop Edge"], channel: "msedge" } },
  ],
  webServer: {
    // The web app reads the API address while building.
    command: "npm run build && node tests/e2e/server.mjs",
    env: { API_URL: `${API}/api`, API_INTERNAL_URL: API, PORT: "4100" },
    url: WEB,
    timeout: 300_000,
    reuseExistingServer: false,
  },
});
