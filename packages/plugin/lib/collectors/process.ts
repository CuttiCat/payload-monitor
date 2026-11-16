import type { ProcessSnapshot } from "#/schemas/ProcessSnapshot.ts"

/**
 * Memory and uptime of this Node process.
 *
 * `heap.total` is the current V8 arena, not host RAM.
 *
 * @returns RSS, heap `total`/`used`, and uptime for this process.
 */
export function collectProcess(): ProcessSnapshot {
  const usage = process.memoryUsage()

  return {
    rss: usage.rss,
    heap: {
      total: usage.heapTotal,
      used: usage.heapUsed,
    },
    uptime: process.uptime() * 1_000,
  }
}
