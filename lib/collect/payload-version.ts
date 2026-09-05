import { createRequire } from "node:module"

const require = createRequire(import.meta.url)

/**
 * Version of the `payload` package resolved from this process.
 */
export function readPayloadVersion(): string {
  try {
    const pkg = require("payload/package.json") as { version?: string }
    return pkg.version ?? "unknown"
  } catch {
    return "unknown"
  }
}
