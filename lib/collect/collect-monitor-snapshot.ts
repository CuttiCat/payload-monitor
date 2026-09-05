import os from "node:os"
import type { MonitorLoadSnapshot, MonitorSnapshot, PayloadMonitorPluginOptions } from "../types.js"
import { cpuCount, sampleCpuPercent } from "./cpu.js"
import { collectDisk } from "./disk.js"
import { readEventLoopDelay } from "./event-loop.js"
import { readPayloadVersion } from "./payload-version.js"

function collectLoad(): MonitorLoadSnapshot | undefined {
  if (process.platform === "win32") return undefined
  const [one, five, fifteen] = os.loadavg()
  if (one === undefined || five === undefined || fifteen === undefined) return undefined
  return { one, five, fifteen }
}

function memoryPercent(used: number, total: number): number {
  if (total === 0) return 0
  return (used / total) * 100
}

/**
 * Reads a live host/process snapshot. Nothing is stored.
 *
 * CPU percent is a delta against the previous call in this process, so the
 * first result omits `cpu.percent`.
 *
 * @param options - Optional disk paths; defaults to `[process.cwd()]`.
 * @returns Fresh metrics for this moment.
 */
export async function collectMonitorSnapshot(
  options: PayloadMonitorPluginOptions = {}
): Promise<MonitorSnapshot> {
  const diskPaths = options.disks ?? [process.cwd()]
  const totalMemory = os.totalmem()
  const freeMemory = os.freemem()
  const usedMemory = Math.max(0, totalMemory - freeMemory)
  const usage = process.memoryUsage()
  const cpuPercent = sampleCpuPercent()
  const load = collectLoad()
  const disks = await Promise.all(diskPaths.map(path => collectDisk(path)))

  return {
    memory: {
      total: totalMemory,
      free: freeMemory,
      used: usedMemory,
      percent: memoryPercent(usedMemory, totalMemory),
    },
    process: {
      rss: usage.rss,
      heapUsed: usage.heapUsed,
      heapTotal: usage.heapTotal,
      uptime: process.uptime(),
    },
    cpu: {
      count: cpuCount(),
      ...(cpuPercent === undefined ? {} : { percent: cpuPercent }),
      ...(load === undefined ? {} : { load }),
    },
    disks,
    os: {
      uptime: os.uptime(),
      platform: process.platform,
      arch: process.arch,
      hostname: os.hostname(),
      node: process.version,
      payload: readPayloadVersion(),
    },
    eventLoop: readEventLoopDelay(),
  }
}
