import type { PayloadRequest } from "payload"
import type { DeepReadonly } from "@cutticat/types"
import { type SnapshotDomain, snapshotDomains } from "@/schemas/Snapshot.js"
import type { MetricAccess, PluginAccess } from "./types/access.js"

/**
 * Snapshot domains that `req` may read under the plugin `access` option.
 *
 * Only admin users (`req.user` from the `admin.user` collection) can read anything, whatever
 * `access` says: users of other auth collections never see the monitor. For an admin user,
 * `undefined` opens every domain, a single {@link MetricAccess} is evaluated once and applies to
 * every domain, and in a map a missing key is readable. An empty result means the monitor is
 * closed for this user: the endpoint answers 403 and the admin surfaces are hidden.
 *
 * @param access - The plugin `access` option.
 * @param req - The current request. Not mutated.
 * @returns Readable domains in schema order.
 * @example
 * ```typescript
 * // A custom view swapped in through `components` gets `access` as a server prop
 * if ((await getReadableDomains(access, req)).length === 0) notFound()
 * ```
 */
export async function getReadableDomains(
  access: DeepReadonly<PluginAccess> | undefined,
  req: PayloadRequest
): Promise<SnapshotDomain[]> {
  if (req.user?.collection !== req.payload.config.admin.user) return []
  if (access == null) return [...snapshotDomains]
  if (typeof access !== "object") return (await allows(access)) ? [...snapshotDomains] : []

  const readable: SnapshotDomain[] = []

  for (const domain of snapshotDomains) {
    if (await allows(access[domain] ?? true)) readable.push(domain)
  }

  return readable

  // Helpers

  /**
   * @param rule - Gate for one domain or the whole monitor.
   * @returns Whether `req` passes the gate. Only `true` passes, so a Payload `Where` returned
   *   by a collection access function closes the gate instead of opening it.
   */
  async function allows(rule: DeepReadonly<MetricAccess>): Promise<boolean> {
    return typeof rule === "boolean" ? rule : (await rule({ req })) === true
  }
}
