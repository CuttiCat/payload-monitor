import { monitorEventLoopDelay, type IntervalHistogram } from "node:perf_hooks"

const nanosecondsPerMillisecond = 1e6

let histogram: IntervalHistogram | undefined

function getHistogram(): IntervalHistogram {
  if (histogram === undefined) {
    histogram = monitorEventLoopDelay({ resolution: 20 })
    histogram.enable()
  }
  return histogram
}

/**
 * Event loop delay in milliseconds since the histogram was enabled.
 */
export function readEventLoopDelay(): { meanMs: number; maxMs: number } {
  const sample = getHistogram()
  const meanMs = sample.mean / nanosecondsPerMillisecond
  const maxMs = sample.max / nanosecondsPerMillisecond
  return {
    meanMs: Number.isFinite(meanMs) ? meanMs : 0,
    maxMs: Number.isFinite(maxMs) ? maxMs : 0,
  }
}

/**
 * Stops the delay histogram so a Node process can exit (tests).
 */
export function stopEventLoopMonitor(): void {
  histogram?.disable()
  histogram = undefined
}
