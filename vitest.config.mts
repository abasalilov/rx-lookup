import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true }, // "@/..." imports
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
  },
});
