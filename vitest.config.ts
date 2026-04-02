import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    passWithNoTests: true
  },
  resolve: {
    alias: {
      "@mcp-holyrics/shared": resolve(__dirname, "packages/shared/src/index.ts"),
      "@mcp-holyrics/tool-contracts": resolve(
        __dirname,
        "packages/tool-contracts/src/index.ts"
      ),
      "@mcp-holyrics/domain": resolve(__dirname, "packages/domain/src/index.ts"),
      "@mcp-holyrics/holyrics-client": resolve(
        __dirname,
        "packages/holyrics-client/src/index.ts"
      )
    }
  }
});
