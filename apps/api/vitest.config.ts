import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: false,
    globalSetup: ["./tests/global-setup.ts"],
    setupFiles: ["./tests/setup.ts"],
    testTimeout: 30_000,
    hookTimeout: 60_000,
    // All test files share one in-memory MongoDB instance and some mutate
    // shared singleton state (e.g. Settings) — run files sequentially so
    // they can't interleave and contaminate each other.
    fileParallelism: false,
  },
});
