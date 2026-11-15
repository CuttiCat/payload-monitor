import type { PayloadRequest } from "payload"
import { monitorPlugin } from "@cutticat/payload-monitor"
import { dataDir, pluginDir } from "@/lib/paths"

/** Live host metrics in the playground admin. Only `admin` users see them. */
export const monitor = monitorPlugin({
  access: isAdmin,
  disks: [dataDir, pluginDir],
  admin: { widget: { defaultLayout: true } },
})

/**
 * @param args - Access arguments.
 * @returns Whether the request user is an admin.
 */
function isAdmin({ req }: { req: PayloadRequest }): boolean {
  return req.user?.role === "admin"
}
