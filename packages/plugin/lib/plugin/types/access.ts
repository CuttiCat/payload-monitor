import type { PayloadRequest } from "payload"
import type { FullyUndefinable } from "@cutticat/types"
import type { Snapshot } from "@/schemas/Snapshot.js"

/** Access map keyed by {@link Snapshot} domain. */
export type MetricAccessMap = FullyUndefinable<{
  [K in keyof Snapshot & string]: MetricAccess
}>

/**
 * Per-metric gate. `false` turns the domain off; a function decides per request.
 * Omitted or `true` keeps the domain for any logged-in user.
 */
export type MetricAccess = boolean | ((args: { req: PayloadRequest }) => boolean | Promise<boolean>)
