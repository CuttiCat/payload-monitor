import bytes from "bytes"
import type { LoadSnapshot } from "#/schemas/LoadSnapshot.ts"

/** Placeholder shown when a formatted value is missing. */
export const emptyString = "—"

/**
 * Formats a 0–100 percent value, or {@link emptyString} when `value` is not a number.
 *
 * @param value - Value to format.
 * @returns Formatted value, or {@link emptyString} when `value` is `undefined` or `null`.
 */
export function formatPercent(value: number | undefined | null): string {
  return value != null && Number.isFinite(value) ? `${value.toFixed(1)}%` : emptyString
}

/**
 * Formats a byte value, or {@link emptyString} when `value` is not a number.
 *
 * @param value - Value to format.
 * @returns Formatted value, or {@link emptyString} when `value` is `undefined` or `null`.
 */
export function formatBytes(value: number | undefined | null): string {
  return value != null && Number.isFinite(value) ? (bytes(value) ?? emptyString) : emptyString
}

/**
 * Formats 1 / 5 / 15 minute load averages, two decimal places each.
 *
 * @param load - Load averages to format.
 * @returns `one / five / fifteen`.
 */
export function formatLoad({ one, five, fifteen }: Readonly<LoadSnapshot>): string {
  return `${one.toFixed(2)} / ${five.toFixed(2)} / ${fifteen.toFixed(2)}`
}
