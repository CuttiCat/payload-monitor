import type { z } from "zod"
import { DataSizeBytesSchema } from "@cutticat/zod-extras"
import { createUsageSchema } from "./factory.ts"

/**
 * Occupied and total capacity in bytes.
 *
 * Built by {@link createUsageSchema} with {@link DataSizeBytesSchema}: a byte count or a size
 * string such as `"10MB"`.
 */
export const BytesUsageSchema = createUsageSchema(DataSizeBytesSchema)

/** Type inferred from {@link BytesUsageSchema}. */
export type BytesUsage = z.infer<typeof BytesUsageSchema>
