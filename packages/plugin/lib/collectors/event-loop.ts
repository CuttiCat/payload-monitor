import { monitorEventLoopDelay } from "node:perf_hooks"
import type { EventLoopSnapshot } from "#/schemas/EventLoopSnapshot.ts"

/** Sampling interval passed to `monitorEventLoopDelay`, in milliseconds. */
const resolutionMs = 20

/** `IntervalHistogram` in @types/node 25, `ELDHistogram` in 24. */
type Histogram = ReturnType<typeof monitorEventLoopDelay>

let histogram: Histogram | undefined

/**
 * Event-loop lag since the previous snapshot in this process, in milliseconds.
 *
 * Histogram values include {@link resolutionMs}; that interval is subtracted so
 * idle sits near 0. The first call enables the histogram and typically returns
 * zeros.
 *
 * @returns Mean and max lag, in milliseconds.
 */
export function collectEventLoop(): EventLoopSnapshot {
  const sample = getHistogram()
  const mean = nsToLagMs(sample.mean)
  const max = nsToLagMs(sample.max)

  sample.reset()

  return { mean, max }
}

// Helpers

/**
 * Converts a histogram value in nanoseconds to lag in milliseconds.
 *
 * @param ns - Delay from `monitorEventLoopDelay`, in nanoseconds.
 * @returns Lag in milliseconds, not below 0.
 */
function nsToLagMs(ns: number): number {
  const lag = ns / 1e6 - resolutionMs
  return Number.isFinite(lag) && lag >= 0 ? lag : 0
}

/**
 * Enables a process-wide event-loop delay histogram on first use.
 *
 * @returns The shared histogram.
 */
function getHistogram(): Histogram {
  if (histogram == null) {
    histogram = monitorEventLoopDelay({ resolution: resolutionMs })
    histogram.enable()
  }

  return histogram
}
