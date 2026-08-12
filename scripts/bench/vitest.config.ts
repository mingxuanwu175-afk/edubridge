import { defineConfig } from "vitest/config";
import path from "node:path";

/**
 * A config of its own, on purpose: the bench must never be picked up by the
 * project suite. `npx vitest run` stays exactly what it was, and this file is
 * the only way to reach the bench.
 *
 *   RUN_BENCH=1 npx vitest run --config scripts/bench/vitest.config.ts
 */
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "../..") } },
  test: {
    environment: "node",
    include: ["scripts/bench/**/*.test.ts"],
    root: path.resolve(__dirname, "../.."),
  },
});
