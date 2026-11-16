import type { PayloadRequest } from "payload"
import type { FullyUndefinable } from "@cutticat/types"
import type { Snapshot, SnapshotDomain } from "#/schemas/Snapshot.ts"

/**
 * Who sees the monitor. A single {@link MetricAccess} applies to every snapshot domain; a
 * {@link MetricAccessMap} sets domains one by one. A user with no readable domain gets 403 from
 * the endpoint and does not see the page, the nav link, or the widget.
 */
export type PluginAccess = MetricAccess | MetricAccessMap

/** Access map keyed by {@link Snapshot} domain. Missing keys are readable. */
export type MetricAccessMap = FullyUndefinable<{
  [K in SnapshotDomain]: MetricAccess
}>

/** Gate for one domain or the whole monitor. A function decides per request. */
export type MetricAccess = boolean | ((args: { req: PayloadRequest }) => boolean | Promise<boolean>)
