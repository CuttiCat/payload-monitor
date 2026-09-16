import assert from "node:assert"
import { test } from "node:test"
import { toTranslationKey } from "@/plugin/i18n/functions.js"

test("toTranslationKey joins the namespace and leaf", () => {
  assert.strictEqual(toTranslationKey("navLabel"), "cutticat:monitor:navLabel")
})
