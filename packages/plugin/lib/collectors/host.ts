import { readFile } from "node:fs/promises"
import os from "node:os"
import resolvePackage from "resolve-pkg"
import { z } from "zod"
import type { HostSnapshot } from "#/schemas/HostSnapshot.ts"

const PackageJsonSchema = z.object({
  version: z.string(),
})

/**
 * Host identity, runtime versions, and uptime.
 *
 * @returns Platform, arch, hostname, uptime, Node version, and Payload version when readable.
 */
export async function collectHost(): Promise<HostSnapshot> {
  const payloadVersion = await readPayloadVersion()

  return {
    platform: process.platform,
    arch: process.arch,
    hostname: os.hostname(),
    uptime: os.uptime() * 1_000,
    node: process.version,
    ...(payloadVersion == null ? {} : { payload: payloadVersion }),
  }
}

// Helpers

/**
 * Version of the `payload` package on disk.
 *
 * `payload/package.json` is not in Payload's `exports`; `resolve-pkg` still
 * finds it and appends the rest of the specifier to the package root.
 *
 * @returns The version string, or `undefined` if it cannot be read.
 */
async function readPayloadVersion(): Promise<string | undefined> {
  const packageJsonPath = resolvePackage("payload/package.json", { cwd: import.meta.dirname })

  if (packageJsonPath == null) return undefined

  try {
    const packageJsonContent = await readFile(packageJsonPath, "utf8")
    const packageJsonRaw = JSON.parse(packageJsonContent) as unknown
    const packageJson = PackageJsonSchema.parse(packageJsonRaw)

    return packageJson.version.trim() || undefined
  } catch {
    return undefined
  }
}
