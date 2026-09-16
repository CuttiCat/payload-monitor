import { z } from "zod"
import { DurationSchema, NonEmptyStringSchema } from "@cutticat/zod-extras"

/**
 * Host identity, runtime versions, and uptime.
 *
 * `payload` is omitted when the installed version cannot be read.
 * `uptime` is milliseconds since the machine booted.
 */
export const HostSnapshotSchema = z.object({
  platform: NonEmptyStringSchema,
  arch: NonEmptyStringSchema,
  hostname: NonEmptyStringSchema,
  uptime: DurationSchema,
  node: NonEmptyStringSchema,
  payload: NonEmptyStringSchema.optional(),
})

/** Type inferred from {@link HostSnapshotSchema}. */
export type HostSnapshot = z.infer<typeof HostSnapshotSchema>
