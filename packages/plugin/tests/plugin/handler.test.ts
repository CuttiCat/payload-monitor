import assert from "node:assert/strict"
import { test } from "node:test"
import type { Endpoint, PayloadRequest } from "payload"
import { endpointPath } from "#/plugin/constants.ts"
import { createHandler } from "#/plugin/handler.ts"
import { SnapshotSchema } from "#/schemas/index.ts"
import { payload } from "../fixtures/payload/index.ts"

// Tests

test("GET /cutticat/monitor returns 401 without a user", async () => {
  const response = await invoke(monitorEndpoint(), null)

  assert.strictEqual(response.status, 401)
  assert.deepStrictEqual(await response.json(), { message: "Unauthorized" })
})

test("GET /cutticat/monitor returns a snapshot for a logged-in user", async () => {
  const created = await payload.create({
    collection: "users",
    data: {
      email: "monitor@example.com",
      password: "monitor-pass-123",
    },
  })
  const user = { ...created, collection: "users" } as PayloadRequest["user"]
  const response = await invoke(monitorEndpoint(), user)

  assert.strictEqual(response.status, 200)

  const body = SnapshotSchema.parse(await response.json())
  const memory = body.memory ?? assert.fail("expected memory")
  const cpu = body.cpu ?? assert.fail("expected cpu")
  const disks = body.disks ?? assert.fail("expected disks")
  const host = body.host ?? assert.fail("expected host")

  assert.ok(memory.total > 0)
  assert.ok(cpu.count >= 1)
  assert.ok(disks.length >= 1)
  assert.ok(host.uptime >= 0)
})

test("createHandler omits domains denied by access", async () => {
  const handler = createHandler({ access: { cpu: false, host: false } })
  const req = { payload, user: { id: "1", collection: "users" } } as unknown as PayloadRequest
  const response = await handler(req)

  assert.strictEqual(response.status, 200)

  const body = SnapshotSchema.parse(await response.json())

  assert.strictEqual("cpu" in body, false)
  assert.strictEqual("host" in body, false)
  assert.ok(body.memory != null)
})

test("createHandler omits domains denied by an access function", async () => {
  const handler = createHandler({ access: { memory: () => false, cpu: () => true } })
  const req = { payload, user: { id: "1", collection: "users" } } as unknown as PayloadRequest
  const response = await handler(req)

  assert.strictEqual(response.status, 200)

  const body = SnapshotSchema.parse(await response.json())

  assert.strictEqual("memory" in body, false)
  assert.ok(body.cpu != null)
})

// Helpers

function monitorEndpoint(): Endpoint {
  const endpoint = payload.config.endpoints.find(i => i.path === endpointPath && i.method === "get")
  return endpoint ?? assert.fail("monitor endpoint is missing")
}

async function invoke(endpoint: Endpoint, user: PayloadRequest["user"]): Promise<Response> {
  const handlers = endpoint.handler
  const handler =
    (Array.isArray(handlers) ? handlers[0] : handlers) ?? assert.fail("monitor handler is missing")

  const req = { payload, user } as PayloadRequest
  const result = await handler(req)

  assert.ok(result instanceof Response)

  return result
}
