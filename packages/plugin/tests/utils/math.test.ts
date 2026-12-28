import assert from "node:assert/strict"
import { test } from "node:test"
import { usagePercent } from "#/utils/index.ts"

test("usagePercent is used / total * 100", () => {
  assert.strictEqual(usagePercent({ total: 100, used: 40 }), 40)
})

test("usagePercent is 0 when total is 0", () => {
  assert.strictEqual(usagePercent({ total: 0, used: 0 }), 0)
})
