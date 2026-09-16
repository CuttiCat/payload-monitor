import type { Usage } from "@/schemas/usage/Usage.js"

/**
 * Occupancy percent: `used / total * 100`, or `0` when `total` is `0`.
 *
 * @param usage - Usage to format.
 * @returns Occupancy percent, or `0` when `total` is `0`.
 */
export function usagePercent({ total, used }: Readonly<Usage>): number {
  return total === 0 ? 0 : (used / total) * 100
}
