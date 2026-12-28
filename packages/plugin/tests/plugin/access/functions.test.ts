import assert from "node:assert/strict"
import { test } from "node:test"
import type { PayloadRequest } from "payload"
import { getReadableDomains } from "#/plugin/access/functions.ts"
import type { MetricAccess, PluginAccess } from "#/plugin/access/types.ts"
import { snapshotDomains } from "#/schemas/Snapshot.ts"

// Tests

test("getReadableDomains returns nothing without a user", async () => {
  assert.deepStrictEqual(await getReadableDomains(undefined, request(undefined)), [])
  assert.deepStrictEqual(await getReadableDomains(true, request(undefined)), [])
})

test("getReadableDomains returns nothing for a user outside the admin collection", async () => {
  assert.deepStrictEqual(await getReadableDomains(undefined, request("admin", "customers")), [])
  assert.deepStrictEqual(await getReadableDomains(true, request("admin", "customers")), [])
})

test("getReadableDomains opens every domain when access is undefined", async () => {
  assert.deepStrictEqual(await getReadableDomains(undefined, request("editor")), snapshotDomains)
})

test("getReadableDomains applies a boolean to every domain", async () => {
  assert.deepStrictEqual(await getReadableDomains(true, request("editor")), snapshotDomains)
  assert.deepStrictEqual(await getReadableDomains(false, request("admin")), [])
})

test("getReadableDomains evaluates a single function once", async t => {
  const gate = t.mock.fn(isAdmin)

  assert.deepStrictEqual(await getReadableDomains(gate, request("admin")), snapshotDomains)
  assert.strictEqual(gate.mock.callCount(), 1)
  assert.deepStrictEqual(await getReadableDomains(gate, request("editor")), [])
})

test("getReadableDomains awaits an async function", async () => {
  const gate: PluginAccess = async () => false

  assert.deepStrictEqual(await getReadableDomains(gate, request("admin")), [])
})

test("getReadableDomains treats a Payload Where result as closed", async () => {
  const collectionAccess = () => ({ id: { equals: 1 } })
  const gate = collectionAccess as unknown as MetricAccess

  assert.deepStrictEqual(await getReadableDomains(gate, request("admin")), [])
  assert.deepStrictEqual(await getReadableDomains({ host: gate }, request("admin")), [
    "cpu",
    "disks",
    "eventLoop",
    "memory",
    "process",
  ])
})

test("getReadableDomains keeps missing and undefined map keys readable", async () => {
  const access: PluginAccess = { host: false, cpu: undefined, memory: () => false }

  assert.deepStrictEqual(await getReadableDomains(access, request("admin")), [
    "cpu",
    "disks",
    "eventLoop",
    "process",
  ])
})

test("getReadableDomains passes req to map functions", async () => {
  const access: PluginAccess = { disks: isAdmin }

  assert.ok((await getReadableDomains(access, request("admin"))).includes("disks"))
  assert.ok(!(await getReadableDomains(access, request("editor"))).includes("disks"))
})

test("PluginAccess rejects unknown domains and non-boolean results", () => {
  // @ts-expect-error unknown snapshot domain
  const unknownDomain: PluginAccess = { gpu: false }
  // @ts-expect-error gate must return a boolean
  const wrongResult: PluginAccess = () => "yes"

  assert.ok(unknownDomain != null && wrongResult != null)
})

// Helpers

/**
 * @param args - Access arguments.
 * @returns Whether the request user has the `admin` role.
 */
function isAdmin({ req }: { req: PayloadRequest }): boolean {
  return (req.user as { role?: string } | null)?.role === "admin"
}

/**
 * @param role - User role, or `undefined` for a logged-out request.
 * @param collection - Auth collection of the user. Defaults to the admin collection `users`.
 * @returns A request with `user` and the admin user collection in `payload.config`.
 */
function request(role: "admin" | "editor" | undefined, collection = "users"): PayloadRequest {
  const user = role == null ? null : { id: 1, collection, role }
  return { user, payload: { config: { admin: { user: "users" } } } } as unknown as PayloadRequest
}
