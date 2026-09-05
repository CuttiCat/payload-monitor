import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

/**
 * Walks up from a resolved `payload` entry until `package.json` with
 * `name: "payload"` is found.
 *
 * @param id - Module URL or filename for `createRequire`.
 * @returns Version string, or `undefined` if `payload` cannot be resolved.
 */
function versionFromRequire(id: string): string | undefined {
  try {
    const require = createRequire(id)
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
    // `id` cannot resolve `payload`.
  }
  return undefined
}

/**
 * Version of the `payload` package resolved from this process.
 *
 * `payload/package.json` is not in Payload's `exports`. Next may bundle this
 * file so `import.meta.url` no longer sees the app's `payload`; then we try
 * `process.cwd()`.
 */
export function readPayloadVersion(): string {
  return (
    versionFromRequire(import.meta.url) ??
    versionFromRequire(path.join(process.cwd(), "package.json")) ??
    "unknown"
  )
}
