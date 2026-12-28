import { clsx } from "clsx"
import type { FC } from "react"
import type { FullyUndefinable } from "@cutticat/types"
import { LiveButton, RefreshButton } from "#/components/client/buttons/index.ts"
import { PollIntervalSelector } from "#/components/client/selectors/index.ts"
import "./index.css"

// Types

/** Props for {@link Toolbar}. */
export type ToolbarProps = {
  /** Selected poll interval in milliseconds. */
  intervalMs: number
  /** When `true`, polling is running. */
  live: boolean
  /** Commit a preset interval. */
  onIntervalChange: (intervalMs: number) => void
  /** Toggle live polling. */
  onLiveChange: (live: boolean) => void
  /** Fetch one snapshot now. */
  onRefresh: () => void
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
  /** Interval pills, in milliseconds. Defaults to the {@link PollIntervalSelector} presets. */
  intervalPresets: readonly number[]
}>

// Constants

const baseClass = "cutticat-monitor-toolbar"

// Component

/** Poll interval, live/pause, and manual refresh. */
export const Toolbar: FC<ToolbarProps> = ({
  className,
  intervalMs,
  live,
  onIntervalChange,
  onLiveChange,
  onRefresh,
  intervalPresets,
}) => (
  <div className={clsx(baseClass, className)}>
    <PollIntervalSelector
      intervalMs={intervalMs}
      onIntervalChange={onIntervalChange}
      presets={intervalPresets}
    />
    <div className={`${baseClass}__group`}>
      <LiveButton live={live} onLiveChange={onLiveChange} />
      <RefreshButton onRefresh={onRefresh} />
    </div>
  </div>
)
