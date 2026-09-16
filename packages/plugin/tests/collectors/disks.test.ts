import assert from "node:assert"
import { test } from "node:test"
import { collectDisks } from "@/collectors/disks.js"

test("collectDisks returns nothing for an empty list", async () => {
  assert.deepStrictEqual(await collectDisks([]), [])
})
