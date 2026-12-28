import assert from "node:assert/strict"
import { test } from "node:test"
import { CpuSnapshotSchema } from "#/schemas/CpuSnapshot.ts"

test("CpuSnapshotSchema allows a missing percent and load", () => {
  assert.deepStrictEqual(CpuSnapshotSchema.parse({ count: 4 }), { count: 4 })
})

test("CpuSnapshotSchema rejects a non-positive core count", () => {
  assert.throws(() => CpuSnapshotSchema.parse({ count: 0 }))
})

test("CpuSnapshotSchema clamps a percent that overshoots the range", () => {
  assert.strictEqual(CpuSnapshotSchema.parse({ count: 4, percent: 100.0001 }).percent, 100)
  assert.strictEqual(CpuSnapshotSchema.parse({ count: 4, percent: -0.5 }).percent, 0)
})
