import assert from "node:assert"
import { tmpdir } from "node:os"
import path from "node:path"
import { after, test } from "node:test"
import { setTimeout as delay } from "node:timers/promises"
import { collectMonitorSnapshot } from "@/collect/collect-monitor-snapshot.js"
import { stopEventLoopMonitor } from "@/collect/event-loop.js"

function assertFiniteNonNegative(value: number, label: string): void {
  assert.equal(typeof value, "number", label)
  assert.ok(Number.isFinite(value), `${label} should be finite`)
  assert.ok(value >= 0, `${label} should be >= 0`)
}

after(() => {
  stopEventLoopMonitor()
})

test("collectMonitorSnapshot returns a well-formed host snapshot", async () => {
  const snapshot = await collectMonitorSnapshot({ disks: [process.cwd()] })
  const cwdDisk = snapshot.disks[0]
  if (cwdDisk === undefined) assert.fail("expected a disk entry for cwd")

  assertFiniteNonNegative(snapshot.memory.total, "memory.total")
  assertFiniteNonNegative(snapshot.memory.free, "memory.free")
  assertFiniteNonNegative(snapshot.memory.used, "memory.used")
  assertFiniteNonNegative(snapshot.memory.percent, "memory.percent")
  assert.ok(snapshot.memory.total >= snapshot.memory.used)

  assertFiniteNonNegative(snapshot.process.rss, "process.rss")
  assertFiniteNonNegative(snapshot.process.heapUsed, "process.heapUsed")
  assertFiniteNonNegative(snapshot.process.heapTotal, "process.heapTotal")
  assertFiniteNonNegative(snapshot.process.uptime, "process.uptime")

  assert.ok(snapshot.cpu.count >= 1)
  assert.ok(!("error" in cwdDisk), `cwd disk failed: ${"error" in cwdDisk ? cwdDisk.error : ""}`)
  if ("error" in cwdDisk) return
  assert.ok(cwdDisk.total > 0)
  assertFiniteNonNegative(cwdDisk.used, "disk.used")
  assert.ok(cwdDisk.total >= cwdDisk.used)

  assertFiniteNonNegative(snapshot.os.uptime, "os.uptime")
  assert.ok(snapshot.os.platform.length > 0)
  assert.ok(snapshot.os.arch.length > 0)
  assert.ok(snapshot.os.hostname.length > 0)
  assert.match(snapshot.os.node, /^v\d+/)
  assert.match(snapshot.os.payload, /^\d+\.\d+/)

  assertFiniteNonNegative(snapshot.eventLoop.meanMs, "eventLoop.meanMs")
  assertFiniteNonNegative(snapshot.eventLoop.maxMs, "eventLoop.maxMs")

  if (process.platform !== "win32") {
    const load = snapshot.cpu.load
    assert.ok(load !== undefined)
    assertFiniteNonNegative(load.one, "load.one")
    assert.ok(snapshot.os.uptime > 0)
  }
})

test("cpu.percent is in [0, 100] on the second sample", async () => {
  await collectMonitorSnapshot()
  await delay(200)
  const snapshot = await collectMonitorSnapshot()
  const percent = snapshot.cpu.percent
  assert.ok(percent !== undefined)
  assert.ok(percent >= 0)
  assert.ok(percent <= 100)
})

test("a missing disk path records error and leaves other disks intact", async () => {
  const missing = path.join(tmpdir(), "payload-monitor-missing-disk", "nope")
  const snapshot = await collectMonitorSnapshot({
    disks: [missing, process.cwd()],
  })
  assert.equal(snapshot.disks.length, 2)
  const failed = snapshot.disks[0]
  const ok = snapshot.disks[1]
  if (failed === undefined || ok === undefined) assert.fail("expected two disk entries")
  assert.ok("error" in failed)
  assert.ok(!("error" in ok))
  if ("error" in ok) return
  assert.ok(ok.total > 0)
})
