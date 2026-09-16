import type { FC } from "react"
import { clsx } from "clsx"
import type { FullyUndefinable } from "@cutticat/types"
import "./index.css"

// Types

/** Props for {@link UsageBar}. */
export type UsageBarProps = {
  /** Occupancy in `[0, 100]`. */
  percent: number
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
  /** Compact variant. */
  compact: boolean
  /** Occupancy at or above which the bar turns danger. */
  dangerPercent: number
  /** Occupancy at or above which the bar turns warning. */
  warnPercent: number
}>

// Constants

/** Occupancy at or above which {@link UsageBar} turns danger. */
export const usageBarDefaultDangerPercent = 90

/** Occupancy at or above which {@link UsageBar} turns warning. */
export const usageBarDefaultWarnPercent = 75

// Component

const baseClass = "cutticat-monitor-usage-bar"

/** Occupancy gauge. Lower percent is better. */
export const UsageBar: FC<UsageBarProps> = ({
  percent,
  className,
  compact = false,
  dangerPercent = usageBarDefaultDangerPercent,
  warnPercent = usageBarDefaultWarnPercent,
}) => {
  const value = Math.min(100, Math.max(0, percent))

  return (
    // biome-ignore lint/a11y/useSemanticElements: native meter fill needs vendor CSS
    <div
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={value}
      className={clsx(baseClass, compact && `${baseClass}--compact`, className)}
      data-tone={barTone(value)}
      role="meter"
    >
      <div className={`${baseClass}__fill`} style={{ width: `${value}%` }} />
    </div>
  )

  function barTone(percent: number): "danger" | "ok" | "warn" {
    if (percent >= dangerPercent) return "danger"
    if (percent >= warnPercent) return "warn"
    return "ok"
  }
}
