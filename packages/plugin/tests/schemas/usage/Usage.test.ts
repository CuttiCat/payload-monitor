import assert from "node:assert"
import { test } from "node:test"
import { UsageSchema } from "@/schemas/usage/Usage.js"

test("UsageSchema parses a non-negative count", () => {
  assert.deepStrictEqual(UsageSchema.parse({ total: 10, used: 2 }), { total: 10, used: 2 })
})

test("UsageSchema rejects a negative count", () => {
  assert.throws(() => UsageSchema.parse({ total: 10, used: -1 }))
})
