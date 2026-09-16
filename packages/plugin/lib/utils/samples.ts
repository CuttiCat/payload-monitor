import type { DeepReadonly } from "@cutticat/types"
import type { Snapshot } from "@/schemas/Snapshot.js"

/** A value tagged with the time it was recorded. */
export type Sample<T> = {
  /** When this value was recorded. */
  at: Date
  /** Recorded value. */
  value: T
}

/**
 * Maps sample payloads to finite numbers, keeping `at`.
 *
 * @param samples - Samples to map, oldest first.
 * @param toNumber - Y value for each payload. `undefined` and non-finite results are dropped.
 * @returns Numeric samples in input order, holes omitted.
 */
export function samplesToPoints<T>(
  samples: DeepReadonly<Sample<T>[]>,
  toNumber: (value: DeepReadonly<T>) => number | undefined
): Sample<number>[] {
  return samples.flatMap(({ at, value }) => {
    const y = toNumber(value)
    return y == null || !Number.isFinite(y) ? [] : [{ at, value: y }]
  })
}

/**
 * Keeps samples whose snapshot has `key`, and stores that domain on `value`.
 *
 * @param snapshots - Ring buffer, oldest first.
 * @param key - Snapshot domain to keep.
 * @returns Samples of that domain in input order, holes omitted.
 */
export function narrowSnapshotSamples<K extends keyof Snapshot>(
  snapshots: readonly Sample<Snapshot>[],
  key: K
): Sample<NonNullable<Snapshot[K]>>[] {
  return snapshots.flatMap(({ at, value }) => {
    const narrowed = value[key]
    return narrowed != null ? [{ at, value: narrowed }] : []
  })
}
