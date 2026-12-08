import { z } from "zod"
import { DurationMsSchema } from "@cutticat/zod-extras"

/**
 * Host identity, runtime versions, and uptime.
 *
 * `payload` is omitted when the installed version cannot be read.
 * `uptime` is milliseconds since the machine booted.
 */
export const HostSnapshotSchema = z.object({
  platform: z.string().trim().min(1),
  arch: z.string().trim().min(1),
  hostname: z.string().trim().min(1),
  uptime: DurationMsSchema,
  node: z.string().trim().min(1),
  payload: z.string().trim().min(1).optional(),
})

/** Type inferred from {@link HostSnapshotSchema}. */
export type HostSnapshot = z.infer<typeof HostSnapshotSchema>
