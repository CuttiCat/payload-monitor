import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

const require = createRequire(import.meta.url)

/**
 * Version of the `payload` package resolved from this process.
 *
 * `payload/package.json` is not in Payload's `exports`, so we walk up from the
 * resolved entry file.
 */
export function readPayloadVersion(): string {
  try {
    let dir = path.dirname(require.resolve("payload"))
    for (let i = 0; i < 8; i++) {
      try {
        const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8")) as {
          name?: string
          version?: string
        }
        if (pkg.name === "payload" && pkg.version !== undefined && pkg.version.length > 0) {
          return pkg.version
        }
      } catch {
        // This directory is not a package root.
      }
      const parent = path.dirname(dir)
      if (parent === dir) break
      dir = parent
    }
  } catch {
    // `payload` is not resolvable from this module.
  }
  return "unknown"
}
