import { defineConfig } from "tsdown"

const externals = [
  "payload",
  /^@payloadcms\//,
  "react",
  "react-dom",
  "react/jsx-runtime",
  "@cutticat/types",
]

export default defineConfig([
  {
    entry: "./lib/index.ts",
    format: ["esm"],
    platform: "node",
    tsconfig: "./tsconfig.build.json",
    outDir: "./dist",
    clean: true,
    dts: true,
    external: externals,
  },
  {
    entry: {
      client: "./lib/client.ts",
      rsc: "./lib/rsc.ts",
    },
    format: ["esm"],
    platform: "neutral",
    tsconfig: "./tsconfig.build.json",
    outDir: "./dist",
    clean: false,
    dts: true,
    unbundle: true,
    external: externals,
  },
])
