import assert from "node:assert"
import { test } from "node:test"
import { CpuSnapshotSchema } from "#/schemas/CpuSnapshot.ts"

test("CpuSnapshotSchema allows a missing percent and load", () => {
  assert.deepStrictEqual(CpuSnapshotSchema.parse({ count: 4 }), { count: 4 })
})

test("CpuSnapshotSchema rejects a non-positive core count", () => {
  assert.throws(() => CpuSnapshotSchema.parse({ count: 0 }))
})
