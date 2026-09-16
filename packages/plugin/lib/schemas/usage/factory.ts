import { z } from "zod"

/**
 * Occupied and total capacity in a shared unit.
 *
 * @param unitSchema - Schema for `total` and `used`. Defaults to a non-negative number.
 * @returns A Zod object schema with `total` and `used`.
 */
export function createUsageSchema(unitSchema: z.ZodType<number> = z.number().nonnegative()) {
  return z.object({
    total: unitSchema,
    used: unitSchema,
  })
}
