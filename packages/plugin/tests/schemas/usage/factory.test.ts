import assert from "node:assert/strict"
import { test } from "node:test"
import { z } from "zod"
import { createUsageSchema } from "#/schemas/usage/factory.ts"

test("createUsageSchema parses total and used", () => {
  const parsed = createUsageSchema().parse({ total: 100, used: 40 })
  assert.deepStrictEqual(parsed, { total: 100, used: 40 })
})

test("createUsageSchema rejects a negative count", () => {
  assert.throws(() => createUsageSchema().parse({ total: -1, used: 0 }))
})

test("createUsageSchema uses the unit schema", () => {
  const schema = createUsageSchema(z.number().int())
  assert.deepStrictEqual(schema.parse({ total: 1, used: 2 }), { total: 1, used: 2 })
  assert.throws(() => schema.parse({ total: 1.5, used: 2 }))
})
