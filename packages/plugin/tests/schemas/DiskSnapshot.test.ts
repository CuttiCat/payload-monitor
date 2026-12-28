import assert from "node:assert/strict"
import { test } from "node:test"
import { DiskSnapshotSchema } from "#/schemas/DiskSnapshot.ts"

test("DiskSnapshotSchema parses a measured path", () => {
  const disk = {
    path: "/data",
    inodes: { total: 10, used: 2 },
    space: { total: 100, used: 40 },
  }

  assert.deepStrictEqual(DiskSnapshotSchema.parse(disk), disk)
})

test("DiskSnapshotSchema parses a failed path", () => {
  const disk = { path: "/missing", error: "ENOENT" }
  assert.deepStrictEqual(DiskSnapshotSchema.parse(disk), disk)
})

test("DiskSnapshotSchema rejects an empty path", () => {
  assert.throws(() => DiskSnapshotSchema.parse({ path: "", error: "ENOENT" }))
})
