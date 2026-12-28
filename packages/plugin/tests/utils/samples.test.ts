import assert from "node:assert/strict"
import { test } from "node:test"
import type { Snapshot } from "#/schemas/index.ts"
import { narrowSnapshotSamples, type Sample, samplesToPoints } from "#/utils/index.ts"

test("narrowSnapshotSamples keeps the domain and drops holes", () => {
  const at = new Date(0)
  const later = new Date(1)
  const snapshots: Sample<Snapshot>[] = [
    { at, value: { cpu: { count: 2, percent: 10 } } },
    { at: later, value: {} },
  ]

  assert.deepStrictEqual(narrowSnapshotSamples(snapshots, "cpu"), [
    { at, value: { count: 2, percent: 10 } },
  ])
})

test("samplesToPoints drops empty and non-finite values", () => {
  const first = new Date(0)
  const last = new Date(3)
  const points = samplesToPoints(
    [
      { at: first, value: 1.5 },
      { at: new Date(1), value: undefined },
      { at: new Date(2), value: Number.NaN },
      { at: last, value: 2 },
    ],
    value => value
  )

  assert.deepStrictEqual(points, [
    { at: first, value: 1.5 },
    { at: last, value: 2 },
  ])
})
