import type { FullyUndefinable } from "@cutticat/types"

/**
 * Options for {@link payloadMonitorPlugin} and {@link collectMonitorSnapshot}.
 */
export type PayloadMonitorPluginOptions = FullyUndefinable<{
  /**
   * Filesystem paths to measure with `statfs`.
   *
   * Defaults to `[process.cwd()]`.
   */
  disks: string[]
}>

/**
 * Load averages. Omitted on Windows, where `os.loadavg()` is always zeros.
 */
export type MonitorLoadSnapshot = {
  one: number
  five: number
  fifteen: number
}

/**
 * CPU snapshot for the host visible to this process.
 */
export type MonitorCpuSnapshot = {
  count: number
} & FullyUndefinable<{
  /**
   * Host busy percent over the interval since the previous snapshot in this
   * process. Missing on the first call.
   */
  percent: number
  load: MonitorLoadSnapshot
}>

/**
 * One configured disk path. Failed `statfs` calls keep other paths intact.
 */
export type MonitorDiskSnapshot =
  | {
      path: string
      total: number
      free: number
      used: number
      percent: number
      files: number
      ffree: number
    }
  | {
      path: string
      error: string
    }

/**
 * Live metrics snapshot returned by {@link collectMonitorSnapshot}.
 */
export type MonitorSnapshot = {
  memory: {
    total: number
    free: number
    used: number
    percent: number
  }
  process: {
    rss: number
    heapUsed: number
    heapTotal: number
    uptime: number
  }
  cpu: MonitorCpuSnapshot
  disks: MonitorDiskSnapshot[]
  os: {
    uptime: number
    platform: string
    arch: string
    hostname: string
    node: string
    payload: string
  }
  eventLoop: {
    meanMs: number
    maxMs: number
  }
}
