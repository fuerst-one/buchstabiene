import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  esbuild: { jsx: "automatic" },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    // Agent worktrees live inside the project and contain full repo copies.
    exclude: [...configDefaults.exclude, ".claude/**"],
    server: { deps: { inline: ["next-auth"] } },
  },
});
