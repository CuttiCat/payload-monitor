import type { z } from "zod"
import { DataSizeSchema } from "@cutticat/zod-extras"
import { createUsageSchema } from "./factory.ts"

/**
 * Occupied and total capacity in bytes.
 *
 * Built by {@link createUsageSchema} with {@link DataSizeSchema}: a byte count or a size
 * string such as `"10MB"`.
 */
export const BytesUsageSchema = createUsageSchema(DataSizeSchema)

/** Type inferred from {@link BytesUsageSchema}. */
export type BytesUsage = z.infer<typeof BytesUsageSchema>
