import type { PayloadRequest } from "payload"
import { collectMonitorSnapshot } from "../collect/collect-monitor-snapshot.js"
import type { PayloadMonitorPluginOptions } from "../types.js"

/**
 * GET handler for the monitor snapshot. Requires a logged-in user.
 *
 * @param options - Same options as the plugin (disk paths).
 */
export function createMonitorHandler(
  options: PayloadMonitorPluginOptions
): (req: PayloadRequest) => Promise<Response> {
  return async function monitorHandler(req: PayloadRequest): Promise<Response> {
    if (req.user == null) {
      return Response.json({ message: "Unauthorized" }, { status: 401 })
    }
    const snapshot = await collectMonitorSnapshot(options)
    return Response.json(snapshot)
  }
}
