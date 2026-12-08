import { z } from "zod"
import { DataSizeBytesSchema, DurationMsSchema } from "@cutticat/zod-extras"
import { BytesUsageSchema } from "./usage/BytesUsage.ts"

/**
 * Memory and uptime of this Node process.
 *
 * `heap.total` is the current V8 arena, not host RAM.
 * `uptime` is milliseconds since this process started.
 */
export const ProcessSnapshotSchema = z.object({
  rss: DataSizeBytesSchema,
  heap: BytesUsageSchema,
  uptime: DurationMsSchema,
})

/** Type inferred from {@link ProcessSnapshotSchema}. */
export type ProcessSnapshot = z.infer<typeof ProcessSnapshotSchema>
