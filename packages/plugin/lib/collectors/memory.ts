import os from "node:os"
import type { BytesUsage } from "@/schemas/usage/BytesUsage.js"

/**
 * Host RAM, in bytes.
 *
 * @returns Total and used memory as seen by this process.
 */
export function collectMemory(): BytesUsage {
  const total = os.totalmem()
  const free = os.freemem()

  return {
    used: Math.max(0, total - free),
    total,
  }
}
