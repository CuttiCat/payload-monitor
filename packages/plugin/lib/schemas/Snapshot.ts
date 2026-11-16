import { z } from "zod"
import { BytesUsageSchema } from "./usage/BytesUsage.ts"
import { CpuSnapshotSchema } from "./CpuSnapshot.ts"
import { DiskSnapshotSchema } from "./DiskSnapshot.ts"
import { EventLoopSnapshotSchema } from "./EventLoopSnapshot.ts"
import { HostSnapshotSchema } from "./HostSnapshot.ts"
import { ProcessSnapshotSchema } from "./ProcessSnapshot.ts"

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

/** Top-level {@link Snapshot} key: one block of metrics such as `cpu` or `disks`. */
export type SnapshotDomain = keyof Snapshot & string

/** Every {@link SnapshotDomain}, in schema order. */
export const snapshotDomains: readonly SnapshotDomain[] = Object.keys(
  SnapshotSchema.shape
) as SnapshotDomain[]
