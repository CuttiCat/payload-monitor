import { statfs } from "node:fs/promises"
import type { MonitorDiskSnapshot } from "../types.js"

function diskErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.length > 0) return error.message
  return "statfs failed"
}

/**
 * Measures one filesystem via `statfs`.
 *
 * @param diskPath - Path that must exist on a mounted filesystem.
 */
export async function collectDisk(diskPath: string): Promise<MonitorDiskSnapshot> {
  try {
    const stats = await statfs(diskPath)
    const total = stats.blocks * stats.bsize
    const free = stats.bavail * stats.bsize
    const used = Math.max(0, total - free)
    const percent = total === 0 ? 0 : (used / total) * 100
    return {
      path: diskPath,
      total,
      free,
      used,
      percent,
      files: stats.files,
      ffree: stats.ffree,
    }
  } catch (error) {
    return { path: diskPath, error: diskErrorMessage(error) }
  }
}
