import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import type { Snapshot, SnapshotDomain } from "#/schemas/Snapshot.ts"
import { collectCpu } from "./cpu.ts"
import { collectDisks } from "./disks.ts"
import { collectEventLoop } from "./event-loop.ts"
import { collectHost } from "./host.ts"
import { collectMemory } from "./memory.ts"
import { collectProcess } from "./process.ts"

/**
 * Snapshot keys that {@link collectSnapshot} may skip.
 *
 * Known domains autocomplete. `(string & {})` also accepts any string, so
 * custom keys can be listed before they exist on the snapshot type.
 */
export type CollectSnapshotExclude = SnapshotDomain | (string & {})

/** Options for {@link collectSnapshot}. */
export type CollectSnapshotOptions = FullyUndefinable<{
  /** Filesystem paths to measure with `statfs`. Defaults to `[process.cwd()]`. */
  disks: string[]
  /** Snapshot keys to skip. Unknown names are ignored. */
  exclude: CollectSnapshotExclude[]
}>

/**
 * Reads a live host/process snapshot. Nothing is stored.
 *
 * CPU percent is a delta against the previous call in this process, so the
 * first result omits `cpu.percent`.
 *
 * @param options - Collector options. `disks` defaults to `[process.cwd()]`.
 * @returns A {@link Snapshot} for this moment.
 */
export async function collectSnapshot({
  disks = [process.cwd()],
  exclude = [],
}: DeepReadonly<CollectSnapshotOptions> = {}): Promise<Snapshot> {
  const skip = new Set(exclude)
  const snapshot: Snapshot = {}

  if (!skip.has("memory")) snapshot.memory = collectMemory()
  if (!skip.has("process")) snapshot.process = collectProcess()
  if (!skip.has("cpu")) snapshot.cpu = collectCpu()
  if (!skip.has("disks")) snapshot.disks = await collectDisks(disks)
  if (!skip.has("eventLoop")) snapshot.eventLoop = collectEventLoop()
  if (!skip.has("host")) snapshot.host = await collectHost()

  return snapshot
}
