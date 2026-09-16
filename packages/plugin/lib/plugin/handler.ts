import type { PayloadHandler } from "payload"
import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { collectSnapshot, type CollectSnapshotExclude } from "@/collectors/full.js"
import type { MetricAccessMap } from "./types/access.js"

/** Disk paths and per-domain access for {@link createHandler}. */
export type CreateHandlerOptions = FullyUndefinable<{
  /** Filesystem paths to measure with `statfs`. Defaults to `[process.cwd()]`. */
  disks: string[]
  /** Per-domain access. Missing keys are visible to every logged-in user. */
  access: MetricAccessMap
}>

/**
 * GET handler for the monitor snapshot.
 *
 * Returns 401 when `req.user` is missing. For each `access` key, `false` or a function that
 * returns false skips that snapshot domain; omitted keys and `true` stay visible.
 *
 * @param options - {@link CreateHandlerOptions}. Defaults to `{}`.
 * @returns A Payload endpoint handler.
 */
export function createHandler({
  disks,
  access = {},
}: DeepReadonly<CreateHandlerOptions> = {}): PayloadHandler {
  return async req => {
    if (req.user == null) return Response.json({ message: "Unauthorized" }, { status: 401 })

    const exclude: CollectSnapshotExclude[] = []

    for (const [key, value] of Object.entries(access)) {
      if (value == null || value === true) continue
      if (value === false || !(await value({ req }))) exclude.push(key as keyof typeof access)
    }

    const snapshot = await collectSnapshot({ disks, exclude })

    return Response.json(snapshot)
  }
}
