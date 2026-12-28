import assert from "node:assert/strict"
import { test } from "node:test"
import { emptyString, formatBytes, formatLoad, formatPercent } from "#/utils/index.ts"

test("formatPercent uses one decimal place", () => {
  assert.strictEqual(formatPercent(12.34), "12.3%")
  assert.strictEqual(formatPercent(50), "50.0%")
})

test("formatPercent is emptyString when the value is not finite", () => {
  assert.strictEqual(formatPercent(Number.NaN), emptyString)
  assert.strictEqual(formatPercent(Number.POSITIVE_INFINITY), emptyString)
  assert.strictEqual(formatPercent(undefined), emptyString)
  assert.strictEqual(formatPercent(null), emptyString)
})

test("formatBytes uses the bytes package", () => {
  assert.strictEqual(formatBytes(1024), "1KB")
})

test("formatBytes is emptyString when the value is not finite", () => {
  assert.strictEqual(formatBytes(Number.NaN), emptyString)
  assert.strictEqual(formatBytes(Number.POSITIVE_INFINITY), emptyString)
  assert.strictEqual(formatBytes(undefined), emptyString)
  assert.strictEqual(formatBytes(null), emptyString)
})

test("formatLoad prints 1 / 5 / 15 minute averages", () => {
  assert.strictEqual(formatLoad({ one: 0.1, five: 1, fifteen: 2.345 }), "0.10 / 1.00 / 2.35")
})
