const bytesPerKilobyte = 1024
const units = ["B", "KB", "MB", "GB", "TB"] as const

/**
 * Formats a byte count for the dashboard.
 */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—"
  let value = bytes
  let unitIndex = 0
  while (value >= bytesPerKilobyte && unitIndex < units.length - 1) {
    value /= bytesPerKilobyte
    unitIndex += 1
  }
  const digits = unitIndex === 0 || value >= 10 ? 0 : 1
  return `${value.toFixed(digits)} ${units[unitIndex]}`
}

/**
 * Formats a duration in seconds into a short uptime string.
 */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "—"
  const total = Math.floor(seconds)
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const rest = total % 60
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${minutes}m ${rest}s`
}

/**
 * Formats a 0–100 percent value.
 */
export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return "—"
  return `${value.toFixed(1)}%`
}
