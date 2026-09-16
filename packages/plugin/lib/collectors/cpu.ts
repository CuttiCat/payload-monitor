import os from "node:os"
import type { CpuSnapshot } from "@/schemas/CpuSnapshot.js"
import type { LoadSnapshot } from "@/schemas/LoadSnapshot.js"

type CpuTimes = { idle: number; total: number }

let previousTimes: CpuTimes | undefined

/**
 * Host CPU snapshot: core count, optional busy percent and load averages.
 *
 * `percent` is omitted on the first call in this process. `load` is omitted on Windows.
 *
 * @returns CPU snapshot for the host as seen by this process.
 */
export function collectCpu(): CpuSnapshot {
  const percent = collectCpuPercent()
  const load = collectLoad()

  return {
    count: collectCpuCount(),
    ...(percent == null ? {} : { percent }),
    ...(load == null ? {} : { load }),
  }
}

// Helpers

/**
 * Host CPU busy percent since the previous call in this process.
 *
 * @returns Percent in `[0, 100]`, or `undefined` when there is no previous sample.
 */
function collectCpuPercent(): number | undefined {
  const current = readCpuTimes()
  const previous = previousTimes

  previousTimes = current

  if (previous == null) return undefined

  const totalDelta = current.total - previous.total
  const idleDelta = current.idle - previous.idle

  if (totalDelta <= 0) return undefined

  const busy = (1 - idleDelta / totalDelta) * 100

  return Math.min(100, Math.max(0, busy))
}

/**
 * Sums idle and total CPU times across logical cores.
 *
 * @returns Idle and total tick counts.
 */
function readCpuTimes(): CpuTimes {
  let idle = 0
  let total = 0

  for (const cpu of os.cpus()) {
    const { user, nice, sys, idle: idleTime, irq } = cpu.times

    idle += idleTime
    total += user + nice + sys + idleTime + irq
  }

  return { idle, total }
}

/**
 * Number of logical CPUs reported by `os.cpus()`.
 *
 * @returns At least `1`.
 */
function collectCpuCount(): number {
  return Math.max(1, os.cpus().length)
}

/**
 * Load averages when the platform reports them.
 *
 * @returns 1/5/15-minute load, or `undefined` on Windows.
 */
function collectLoad(): LoadSnapshot | undefined {
  if (process.platform === "win32") return undefined

  const numbers = os.loadavg()

  if (numbers.length !== 3) return undefined

  const [one = 0, five = 0, fifteen = 0] = numbers

  return {
    one,
    five,
    fifteen,
  }
}
