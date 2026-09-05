import assert from "node:assert"
import { test } from "node:test"
import type { Config } from "payload"
import { monitorEndpointPath, monitorViewKey, monitorViewPath } from "@/plugin/constants.js"
import { payloadMonitorPlugin } from "@/plugin/payload-monitor-plugin.js"

test("payloadMonitorPlugin registers endpoint, view and nav link", async () => {
  const plugin = payloadMonitorPlugin({ disks: ["/tmp"] })
  const config = await plugin({
    secret: "test",
    collections: [],
  } as unknown as Config)

  const endpoint = config.endpoints?.find(
    item => item.path === monitorEndpointPath && item.method === "get"
  )
  assert.ok(endpoint)

  const view = config.admin?.components?.views?.[monitorViewKey]
  assert.ok(view)
  assert.notEqual(typeof view, "function")
  if (view !== undefined && typeof view !== "function") {
    assert.equal(view.path, monitorViewPath)
    assert.equal(view.Component, "@cutticat/payload-monitor/rsc#MonitorView")
  }

  assert.deepEqual(config.admin?.components?.afterNavLinks, [
    "@cutticat/payload-monitor/rsc#MonitorNavLink",
  ])
  assert.equal(plugin.slug, "@cutticat/payload-monitor")
  const ru = config.i18n?.translations?.ru as { cutticatMonitor?: { navLabel?: string } }
  const en = config.i18n?.translations?.en as { cutticatMonitor?: { navLabel?: string } }
  assert.equal(en?.cutticatMonitor?.navLabel, "Monitor")
  assert.equal(ru?.cutticatMonitor?.navLabel, "Монитор")
  assert.equal(
    config.admin?.dependencies?.cutticatMonitorView?.path,
    "@cutticat/payload-monitor/rsc#MonitorView"
  )
})
