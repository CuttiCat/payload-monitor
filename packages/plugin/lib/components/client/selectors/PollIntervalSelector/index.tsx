import { PillSelector } from "@payloadcms/ui"
import { clsx } from "clsx"
import type { FC } from "react"
import { ms } from "@cutticat/ms"
import type { FullyUndefinable } from "@cutticat/types"

// Types

/** Props for {@link PollIntervalSelector}. */
export type PollIntervalSelectorProps = {
  /** Selected poll interval in milliseconds. */
  intervalMs: number
  /** Commit a preset interval. */
  onIntervalChange: (intervalMs: number) => void
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
  /** Interval pills, in milliseconds. */
  presets: readonly number[]
}>

// Constants

/** Default poll-interval pills, in milliseconds. */
export const pollIntervalSelectorDefaultPresetsMs: readonly number[] = [
  1000, 2000, 5000, 10_000, 30_000,
]

const baseClass = "cutticat-monitor-poll-interval-selector"

// Component

/** Preset poll intervals as Payload pills. */
export const PollIntervalSelector: FC<PollIntervalSelectorProps> = ({
  className,
  intervalMs,
  onIntervalChange,
  presets = pollIntervalSelectorDefaultPresetsMs,
}) => (
  <div className={clsx(baseClass, className)}>
    <PillSelector
      onClick={({ pill }) => onIntervalChange(Number(pill.key))}
      pills={presets.map(presetMs => ({
        key: String(presetMs),
        name: ms(presetMs),
        selected: presetMs === intervalMs,
      }))}
    />
  </div>
)
