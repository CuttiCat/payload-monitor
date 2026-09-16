import { monitorPlugin } from "@cutticat/payload-monitor"
import { dataDir, pluginDir } from "@/lib/paths"

/** Live host metrics in the playground admin. */
export const monitor = monitorPlugin({
  disks: [dataDir, pluginDir],
  admin: { widget: { defaultLayout: true } },
})
