import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    // Everything under test so far is pure logic; no DOM needed yet.
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
