import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true, // "@/..." imports
    // Next.js handles this import itself; Vitest needs a file to load.
    alias: { "server-only": "next/dist/compiled/server-only/empty.js" },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    exclude: [
      ...configDefaults.exclude,
      "e2e/**", // run by Playwright
      "mcp-formulary/**", // has its own package.json and tests
    ],
  },
});
