import { dynamicImportVarsPlugin, importGlobPlugin } from "rolldown/experimental"
import { defineConfig } from "tsdown"

const shared = {
  format: "esm",
  dts: true,
  clean: true,
  tsconfig: "./tsconfig.build.json",
  unbundle: true,
  css: {
    inject: true,
    target: false,
  },
  checks: {
    moduleLevelDirective: false,
    pluginTimings: false,
  },
  // Language files load with a template `import()`; these turn it into one import per file
  plugins: [dynamicImportVarsPlugin(), importGlobPlugin()],
} as const

export default defineConfig([
  {
    ...shared,
    entry: { index: "./lib/index.ts" },
    platform: "node",
    outDir: "./dist/plugin",
  },
  {
    ...shared,
    entry: { index: "./lib/schemas/index.ts" },
    platform: "neutral",
    outDir: "./dist/schemas",
  },
  {
    ...shared,
    entry: { index: "./lib/utils/index.ts" },
    platform: "neutral",
    outDir: "./dist/utils",
  },
  {
    ...shared,
    entry: { index: "./lib/collectors/index.ts" },
    platform: "node",
    outDir: "./dist/collectors",
  },
  {
    ...shared,
    entry: { index: "./lib/hooks/index.ts" },
    platform: "browser",
    outDir: "./dist/hooks",
  },
  {
    ...shared,
    entry: { index: "./lib/components/client/index.ts" },
    platform: "browser",
    outDir: "./dist/components/client",
  },
  {
    ...shared,
    entry: { index: "./lib/components/server/index.ts" },
    platform: "node",
    outDir: "./dist/components/server",
  },
])
