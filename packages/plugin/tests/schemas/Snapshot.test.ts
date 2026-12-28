import assert from "node:assert/strict"
import { test } from "node:test"
import { SnapshotSchema, snapshotDomains } from "#/schemas/Snapshot.ts"

test("SnapshotSchema allows a snapshot with no domains", () => {
  assert.deepStrictEqual(SnapshotSchema.parse({}), {})
})

test("SnapshotSchema drops unknown keys", () => {
  const parsed = SnapshotSchema.parse({
    memory: { total: 10, used: 1 },
    extra: true,
  })

  assert.deepStrictEqual(parsed, { memory: { total: 10, used: 1 } })
})

test("snapshotDomains lists every SnapshotSchema key in schema order", () => {
  assert.deepStrictEqual(snapshotDomains, [
    "cpu",
    "disks",
    "eventLoop",
    "host",
    "memory",
    "process",
  ])
})
