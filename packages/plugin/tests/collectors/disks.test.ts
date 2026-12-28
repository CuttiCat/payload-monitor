import assert from "node:assert/strict"
import { test } from "node:test"
import { collectDisks } from "#/collectors/disks.ts"

test("collectDisks returns nothing for an empty list", async () => {
  assert.deepStrictEqual(await collectDisks([]), [])
})
