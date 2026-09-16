import { statfs } from "node:fs/promises"
import type { DiskSnapshot } from "@/schemas/DiskSnapshot.js"

/**
 * Measures every configured path. A failed `statfs` keeps other paths intact.
 *
 * @param paths - Filesystem paths to measure.
 * @returns One snapshot per path, in the same order.
 */
export async function collectDisks(paths: readonly string[]): Promise<DiskSnapshot[]> {
  return Promise.all(
    paths.map(async path => {
      try {
        const stats = await statfs(path)
        const total = stats.blocks * stats.bsize
        const free = stats.bavail * stats.bsize
        const used = Math.max(0, total - free)

        return {
          path,
          space: { total, used },
          inodes: {
            total: stats.files,
            used: Math.max(0, stats.files - stats.ffree),
          },
        }
      } catch (error) {
        return { path, error: error instanceof Error ? error.message : "statfs failed" }
      }
    })
  )
}
