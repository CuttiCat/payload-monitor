import assert from "node:assert/strict"
import { test } from "node:test"
import { HostSnapshotSchema } from "#/schemas/HostSnapshot.ts"

const host = {
  platform: "darwin",
  arch: "arm64",
  hostname: "dev",
  uptime: 1000,
  node: "v22.18.0",
}

test("HostSnapshotSchema allows a missing payload version", () => {
  assert.deepStrictEqual(HostSnapshotSchema.parse(host), host)
})
