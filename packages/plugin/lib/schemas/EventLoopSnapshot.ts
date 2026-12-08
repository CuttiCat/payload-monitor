import { z } from "zod"
import { DurationMsSchema } from "@cutticat/zod-extras"

/**
 * Event-loop lag since the previous snapshot in this process, in milliseconds.
 *
 * Values are histogram delay minus the sampling resolution, floored at 0.
 * The first sample after the histogram starts is typically near zero.
 */
export const EventLoopSnapshotSchema = z.object({
  mean: DurationMsSchema,
  max: DurationMsSchema,
})

/** Type inferred from {@link EventLoopSnapshotSchema}. */
export type EventLoopSnapshot = z.infer<typeof EventLoopSnapshotSchema>
