import type { PayloadHandler } from "payload"
import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { collectSnapshot } from "@/collectors/full.js"
import { snapshotDomains } from "@/schemas/Snapshot.js"
import type { PluginAccess } from "./types/access.js"
import { getReadableDomains } from "./access.js"

/** Disk paths and access for {@link createHandler}. */
export type CreateHandlerOptions = FullyUndefinable<{
  /** Filesystem paths to measure with `statfs`. Defaults to `[process.cwd()]`. */
  disks: string[]
  /** Who reads which domains. Defaults to every domain for every admin user. */
  access: PluginAccess
}>

/**
 * GET handler for the monitor snapshot.
 *
 * Returns 401 when `req.user` is missing and 403 when {@link getReadableDomains} leaves the user
 * no readable domain (a user outside the `admin.user` collection, or one `access` closes). Otherwise the snapshot holds only the domains this user may read.
 *
 * @param options - {@link CreateHandlerOptions}. Defaults to `{}`.
 * @returns A Payload endpoint handler.
 */
export function createHandler({
  disks,
  access,
}: DeepReadonly<CreateHandlerOptions> = {}): PayloadHandler {
  return async req => {
    if (req.user == null) return Response.json({ message: "Unauthorized" }, { status: 401 })

    const readable = await getReadableDomains(access, req)
    if (readable.length === 0) return Response.json({ message: "Forbidden" }, { status: 403 })

    const exclude = snapshotDomains.filter(domain => !readable.includes(domain))
    const snapshot = await collectSnapshot({ disks, exclude })

    return Response.json(snapshot)
  }
}
