import type { z } from "zod"
import { createUsageSchema } from "./factory.ts"

/**
 * Occupied and total capacity in a unitless count (inode tables, and so on).
 *
 * Built by {@link createUsageSchema} with a non-negative number.
 */
export const UsageSchema = createUsageSchema()

/** Type inferred from {@link UsageSchema}. */
export type Usage = z.infer<typeof UsageSchema>
