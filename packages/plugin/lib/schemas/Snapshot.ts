import { z } from "zod"
import { BytesUsageSchema } from "./usage/BytesUsage.js"
import { CpuSnapshotSchema } from "./CpuSnapshot.js"
import { DiskSnapshotSchema } from "./DiskSnapshot.js"
import { EventLoopSnapshotSchema } from "./EventLoopSnapshot.js"
import { HostSnapshotSchema } from "./HostSnapshot.js"
import { ProcessSnapshotSchema } from "./ProcessSnapshot.js"

/**
 * Live metrics snapshot returned by {@link collectSnapshot}.
 *
 * Top-level keys are domains. Any key may be omitted when that block is not collected.
 */
export const SnapshotSchema = z
  .object({
    cpu: CpuSnapshotSchema,
    disks: DiskSnapshotSchema.array(),
    eventLoop: EventLoopSnapshotSchema,
    host: HostSnapshotSchema,
    memory: BytesUsageSchema,
    process: ProcessSnapshotSchema,
  })
  .partial()

/** Type inferred from {@link SnapshotSchema}. */
export type Snapshot = z.infer<typeof SnapshotSchema>
