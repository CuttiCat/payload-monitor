import os from "node:os"

type CpuTimes = {
  idle: number
  total: number
}

let previousTimes: CpuTimes | undefined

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
 * Host CPU busy percent since the previous call in this process.
 *
 * @returns Percent in `[0, 100]`, or `undefined` when there is no previous sample.
 */
export function sampleCpuPercent(): number | undefined {
  const current = readCpuTimes()
  const previous = previousTimes
  previousTimes = current
  if (previous === undefined) return undefined
  const totalDelta = current.total - previous.total
  const idleDelta = current.idle - previous.idle
  if (totalDelta <= 0) return undefined
  const busy = (1 - idleDelta / totalDelta) * 100
  return Math.min(100, Math.max(0, busy))
}

/**
 * Number of logical CPUs reported by `os.cpus()`.
 */
export function cpuCount(): number {
  return Math.max(1, os.cpus().length)
}
