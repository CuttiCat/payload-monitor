import { z } from "zod"
import { NonEmptyStringSchema } from "@cutticat/zod-extras"
import { BytesUsageSchema } from "./usage/BytesUsage.ts"
import { UsageSchema } from "./usage/Usage.ts"

/** One configured disk path. A failed `statfs` keeps other paths intact. */
export const DiskSnapshotSchema = z.union([
  z.object({
    path: NonEmptyStringSchema,
    inodes: UsageSchema,
    space: BytesUsageSchema,
  }),
  z.object({
    path: NonEmptyStringSchema,
    error: NonEmptyStringSchema,
  }),
])

/** Type inferred from {@link DiskSnapshotSchema}. */
export type DiskSnapshot = z.infer<typeof DiskSnapshotSchema>
