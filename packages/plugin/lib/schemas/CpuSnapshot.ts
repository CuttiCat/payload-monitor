import { z } from "zod"
import { ClampedPercentageSchema } from "@cutticat/zod-extras"
import { LoadSnapshotSchema } from "./LoadSnapshot.ts"

/**
 * CPU of the host visible to this process.
 *
 * `percent` is busy over the interval since the previous snapshot in this process and is omitted
 * on the first call. `load` is omitted on Windows, where `os.loadavg()` is always zeros.
 */
export const CpuSnapshotSchema = z.object({
  count: z.number().int().positive(),
  percent: ClampedPercentageSchema.optional(),
  load: LoadSnapshotSchema.optional(),
})

/** Type inferred from {@link CpuSnapshotSchema}. */
export type CpuSnapshot = z.infer<typeof CpuSnapshotSchema>
