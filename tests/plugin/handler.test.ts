import assert from "node:assert"
import { after, test } from "node:test"
import type { Endpoint, PayloadRequest } from "payload"
import { stopEventLoopMonitor } from "@/collect/event-loop.js"
import { monitorEndpointPath } from "@/plugin/constants.js"
import type { MonitorSnapshot } from "@/types.js"
import { payload } from "../fixtures/payload/index.js"

function monitorEndpoint(): Endpoint {
  const endpoint = payload.config.endpoints.find(
    item => item.path === monitorEndpointPath && item.method === "get"
  )
  if (endpoint === undefined) assert.fail("monitor endpoint is missing")
  return endpoint
}

async function invoke(endpoint: Endpoint, user: PayloadRequest["user"]): Promise<Response> {
  const handlers = endpoint.handler
  const handler = Array.isArray(handlers) ? handlers[0] : handlers
  if (handler === undefined) assert.fail("monitor handler is missing")
  const req = { payload, user } as PayloadRequest
  const result = await handler(req)
  assert.ok(result instanceof Response)
  return result
}

after(() => {
  stopEventLoopMonitor()
})

test("GET /cutticat-monitor returns 401 without a user", async () => {
  const response = await invoke(monitorEndpoint(), null)
  assert.equal(response.status, 401)
})

test("GET /cutticat-monitor returns a snapshot for a logged-in user", async () => {
  const created = await payload.create({
    collection: "users",
    data: {
      email: "monitor@example.com",
      password: "monitor-pass-123",
    },
  })
  const user = { ...created, collection: "users" } as PayloadRequest["user"]
  const response = await invoke(monitorEndpoint(), user)
  assert.equal(response.status, 200)
  const body = (await response.json()) as MonitorSnapshot
  assert.ok(body.memory.total > 0)
  assert.ok(body.cpu.count >= 1)
  assert.ok(body.disks.length >= 1)
  assert.ok(body.os.uptime >= 0)
})
