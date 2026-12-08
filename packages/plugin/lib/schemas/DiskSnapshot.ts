import { z } from "zod"
import { BytesUsageSchema } from "./usage/BytesUsage.ts"
import { UsageSchema } from "./usage/Usage.ts"

/** One configured disk path. A failed `statfs` keeps other paths intact. */
export const DiskSnapshotSchema = z.union([
  z.object({
    path: z.string().trim().min(1),
    inodes: UsageSchema,
    space: BytesUsageSchema,
  }),
  z.object({
    path: z.string().trim().min(1),
    error: z.string().trim().min(1),
  }),
])

/** Type inferred from {@link DiskSnapshotSchema}. */
export type DiskSnapshot = z.infer<typeof DiskSnapshotSchema>
