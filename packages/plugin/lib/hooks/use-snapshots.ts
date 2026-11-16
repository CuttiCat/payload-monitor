"use client"

import { useCallback, useEffect, useState } from "react"
import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { SnapshotSchema, type Snapshot } from "#/schemas/index.ts"
import type { Sample } from "#/utils/index.ts"

// Types

/** Options for {@link useSnapshots}. */
export type UseSnapshotsOptions = FullyUndefinable<{
  /** Ring-buffer length. Values below 1 keep only the latest sample. Defaults to 1. */
  historyLimit: number
  /** Poll period in milliseconds. Defaults to {@link defaultSnapshotsPollIntervalMs}. */
  intervalMs: number
  /** When `false`, polling stops after the in-flight request. Defaults to `true`. */
  live: boolean
}>

/** Result of {@link useSnapshots}. */
export type UseSnapshotsResult = {
  /** Last fetch error message. Cleared after a successful poll. */
  error: string | undefined
  /** Fetch once more without waiting for the interval. */
  reload: () => void
  /** Ring buffer, oldest first. Latest reading is `snapshots.at(-1)` (`value` is the snapshot). */
  snapshots: Sample<Snapshot>[]
}

// Constants

/** Default poll period, in milliseconds. */
export const defaultSnapshotsPollIntervalMs = 5000

// Hook

/**
 * Fetches the monitor endpoint on an interval.
 *
 * Latest reading is `snapshots.at(-1)` (`value` is the snapshot). The widget uses the
 * default length of 1; the view passes a larger {@link UseSnapshotsOptions.historyLimit}.
 *
 * @param apiPath - Relative admin API path, e.g. `/api/cutticat/monitor`.
 * @param options - {@link UseSnapshotsOptions}.
 * @returns The sample ring buffer, the last error, and `reload`. See {@link UseSnapshotsResult}.
 */
export function useSnapshots(
  apiPath: string,
  {
    historyLimit = 1,
    intervalMs = defaultSnapshotsPollIntervalMs,
    live = true,
  }: DeepReadonly<UseSnapshotsOptions> = {}
): UseSnapshotsResult {
  // State

  const [snapshots, setSnapshots] = useState<Sample<Snapshot>[]>([])
  const [error, setError] = useState<string | undefined>()

  // Handlers

  const load = useCallback(async () => {
    try {
      const response = await fetch(apiPath, { credentials: "include" })

      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const data = SnapshotSchema.parse(await response.json())

      setError(undefined)
      setSnapshots(prev =>
        [...prev, { at: new Date(), value: data }].slice(-Math.max(historyLimit, 1))
      )
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "request failed")
    }
  }, [apiPath, historyLimit])

  // Effects

  useEffect(() => {
    load()

    if (!live) return

    const timer = window.setInterval(load, intervalMs)

    return () => window.clearInterval(timer)
  }, [intervalMs, live, load])

  // Result

  return { error, reload: load, snapshots }
}
