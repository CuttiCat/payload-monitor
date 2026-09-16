import { z } from "zod"

/** 1-, 5-, and 15-minute load averages. */
export const LoadSnapshotSchema = z.object({
  one: z.number().nonnegative(),
  five: z.number().nonnegative(),
  fifteen: z.number().nonnegative(),
})

/** Type inferred from {@link LoadSnapshotSchema}. */
export type LoadSnapshot = z.infer<typeof LoadSnapshotSchema>
