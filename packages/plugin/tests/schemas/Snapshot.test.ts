import assert from "node:assert"
import { test } from "node:test"
import { SnapshotSchema, snapshotDomains } from "@/schemas/Snapshot.js"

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
