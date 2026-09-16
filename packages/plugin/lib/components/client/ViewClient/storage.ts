import { defaultSnapshotsPollIntervalMs } from "@/hooks/index.js"

// Constants

/** localStorage key for the page poll interval. Snapshot points are not stored. */
const pollIntervalStorageKey = "@cutticat/payload-monitor:pollIntervalMs"

// Functions

/**
 * Reads the stored poll interval, or {@link defaultSnapshotsPollIntervalMs} when missing or unusable.
 *
 * @returns Stored interval in milliseconds.
 */
export function readStoredPollInterval(): number {
  try {
    const raw = window.localStorage.getItem(pollIntervalStorageKey)
    if (raw == null) return defaultSnapshotsPollIntervalMs
    const parsed = Number(raw)
    return Number.isFinite(parsed) ? parsed : defaultSnapshotsPollIntervalMs
  } catch {
    return defaultSnapshotsPollIntervalMs
  }
}

/**
 * Stores the poll interval. A failed write keeps the in-memory choice only.
 *
 * @param intervalMs - Poll interval in milliseconds.
 */
export function writeStoredPollInterval(intervalMs: number): void {
  try {
    window.localStorage.setItem(pollIntervalStorageKey, String(intervalMs))
  } catch {
    // Private mode or quota — keep the in-memory choice only.
  }
}
