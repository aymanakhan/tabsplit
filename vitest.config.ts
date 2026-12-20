import { defineConfig } from "vitest/config";

export default defineConfig({
  // Read the "@/..." import shortcut from tsconfig.json, the same way Next.js does.
  resolve: { tsconfigPaths: true },
});
