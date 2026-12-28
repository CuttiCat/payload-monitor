import assert from "node:assert/strict"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { setTimeout as delay } from "node:timers/promises"
import { collectSnapshot } from "#/collectors/full.ts"
import { type BytesUsage, SnapshotSchema, type Usage } from "#/schemas/index.ts"
import { usagePercent } from "#/utils/index.ts"

// Tests

test("collectSnapshot returns a well-formed host snapshot", async () => {
  const snapshot = SnapshotSchema.parse(await collectSnapshot({ disks: [process.cwd()] }))
  const disks = snapshot.disks ?? assert.fail("expected disks")
  const cwdDisk = disks[0] ?? assert.fail("expected a disk entry for cwd")
  const memory = snapshot.memory ?? assert.fail("expected memory")
  const processSnapshot = snapshot.process ?? assert.fail("expected process")
  const cpu = snapshot.cpu ?? assert.fail("expected cpu")
  const eventLoop = snapshot.eventLoop ?? assert.fail("expected eventLoop")
  const host = snapshot.host ?? assert.fail("expected host")

  assertUsage(memory, "memory")

  assertFiniteNonNegative(processSnapshot.rss, "process.rss")
  assertUsage(processSnapshot.heap, "process.heap")
  assertFiniteNonNegative(processSnapshot.uptime, "process.uptime")

  assert.ok(cpu.count >= 1)

  if ("error" in cwdDisk) assert.fail(`cwd disk failed: ${cwdDisk.error}`)

  assert.ok(cwdDisk.space.total > 0)
  assertUsage(cwdDisk.space, "disk.space")
  assertUsage(cwdDisk.inodes, "disk.inodes")

  assert.ok(host.platform.length > 0)
  assert.ok(host.arch.length > 0)
  assert.ok(host.hostname.length > 0)
  assertFiniteNonNegative(host.uptime, "host.uptime")
  assert.match(host.node, /^v\d+/)

  const payloadVersion = host.payload ?? assert.fail("expected a payload version")

  assert.match(payloadVersion, /^\d+\.\d+/)

  assertFiniteNonNegative(eventLoop.mean, "eventLoop.mean")
  assertFiniteNonNegative(eventLoop.max, "eventLoop.max")

  if (process.platform !== "win32") {
    const load = cpu.load ?? assert.fail("expected load")

    assertFiniteNonNegative(load.one, "load.one")
    assert.ok(host.uptime > 0)
  }
})

test("cpu.percent is in [0, 100] on the second sample", async () => {
  await collectSnapshot()
  await delay(200)

  const snapshot = SnapshotSchema.parse(await collectSnapshot())
  const percent = snapshot.cpu?.percent ?? assert.fail("expected cpu percent")

  assert.ok(percent >= 0)
  assert.ok(percent <= 100)
})

test("exclude omits those domains from the snapshot", async () => {
  const snapshot = SnapshotSchema.parse(
    await collectSnapshot({
      disks: [process.cwd()],
      exclude: ["cpu", "disks"],
    })
  )

  assert.strictEqual("cpu" in snapshot, false)
  assert.strictEqual("disks" in snapshot, false)
  assert.ok(snapshot.memory != null)
  assert.ok(snapshot.process != null)
  assert.ok(snapshot.eventLoop != null)
  assert.ok(snapshot.host != null)
})

test("unknown exclude keys are ignored", async () => {
  const snapshot = SnapshotSchema.parse(
    await collectSnapshot({
      disks: [process.cwd()],
      exclude: ["notADomain"],
    })
  )

  assert.ok(snapshot.memory != null)
  assert.ok(snapshot.cpu != null)
})

test("a missing disk path records error and leaves other disks intact", async () => {
  const missing = path.join(tmpdir(), "payload-monitor-missing-disk", "nope")
  const snapshot = SnapshotSchema.parse(
    await collectSnapshot({
      disks: [missing, process.cwd()],
    })
  )
  const disks = snapshot.disks ?? assert.fail("expected disks")

  assert.strictEqual(disks.length, 2)

  const failed = disks[0] ?? assert.fail("expected two disk entries")
  const ok = disks[1] ?? assert.fail("expected two disk entries")

  assert.ok("error" in failed)

  if ("error" in ok) assert.fail("expected cwd disk to be measured")

  assert.ok(ok.space.total > 0)
})

// Helpers

function assertFiniteNonNegative(value: number, label: string): void {
  assert.strictEqual(typeof value, "number", label)
  assert.ok(Number.isFinite(value), `${label} should be finite`)
  assert.ok(value >= 0, `${label} should be >= 0`)
}

function assertUsage(usage: BytesUsage | Usage, label: string): void {
  assertFiniteNonNegative(usage.total, `${label}.total`)
  assertFiniteNonNegative(usage.used, `${label}.used`)
  assert.ok(usage.total >= usage.used, `${label}: total >= used`)
  assertFiniteNonNegative(usagePercent(usage), `${label} occupancy`)
}
