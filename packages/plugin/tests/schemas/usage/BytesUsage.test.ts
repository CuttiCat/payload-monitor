import assert from "node:assert/strict"
import { test } from "node:test"
import { BytesUsageSchema } from "#/schemas/usage/BytesUsage.ts"

test("BytesUsageSchema accepts a size string", () => {
  const parsed = BytesUsageSchema.parse({ total: "10MB", used: "2MB" })
  assert.strictEqual(parsed.total, 10 * 1024 * 1024)
  assert.strictEqual(parsed.used, 2 * 1024 * 1024)
})

test("BytesUsageSchema accepts a byte count", () => {
  assert.deepStrictEqual(BytesUsageSchema.parse({ total: 10, used: 2 }), { total: 10, used: 2 })
})

test("BytesUsageSchema rejects a bad size", () => {
  assert.throws(() => BytesUsageSchema.parse({ total: "nope", used: 1 }))
})
