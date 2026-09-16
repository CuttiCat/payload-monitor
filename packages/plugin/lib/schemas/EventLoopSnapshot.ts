import { z } from "zod"
import { DurationSchema } from "@cutticat/zod-extras"

/**
 * Event-loop lag since the previous snapshot in this process, in milliseconds.
 *
 * Values are histogram delay minus the sampling resolution, floored at 0.
 * The first sample after the histogram starts is typically near zero.
 */
export const EventLoopSnapshotSchema = z.object({
  mean: DurationSchema,
  max: DurationSchema,
})

/** Type inferred from {@link EventLoopSnapshotSchema}. */
export type EventLoopSnapshot = z.infer<typeof EventLoopSnapshotSchema>
