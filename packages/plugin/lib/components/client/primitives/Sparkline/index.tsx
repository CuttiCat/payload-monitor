import { type FC, type ReactNode, useCallback } from "react"
import { Area, CartesianGrid, ComposedChart, Line, Tooltip, XAxis, YAxis } from "recharts"
import { ms } from "@cutticat/ms"
import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { emptyString, formatPercent, type Sample } from "#/utils/index.ts"
import "./index.css"

// Types

/** Props for {@link Sparkline}. */
export type SparklineProps = {
  /** Sparkline points. Need not be chronological; they are ordered by `at` before drawing. */
  points: DeepReadonly<Sample<number>[]>
} & FullyUndefinable<{
  /** Series color. Any CSS color. */
  color: string
  /** Tooltip cursor stroke. */
  cursorColor: string
  /** Draw a translucent area under the line. */
  fill: boolean
  /** Cartesian grid and tooltip border. */
  gridColor: string
  /** Axis ticks and tooltip text. */
  tickColor: string
  /** Tooltip panel background. */
  tooltipBackground: string
  /** Y-axis domain. Defaults to 0–100 when {@link SparklineProps.yKind} is `percent`. */
  range: Readonly<SparklineRange>
  /** Y-axis tick format. Defaults to `percent`. */
  yKind: SparklineType
}>

/** Y-axis range. */
export type SparklineRange = {
  /** Minimum Y value. */
  min: number
  /** Maximum Y value. */
  max: number
} & FullyUndefinable<{
  /** Headroom above data max, in Y units. Grows `max` to `Math.max(max, dataMax + pad)`. */
  pad: number
}>

/** Y-axis value type. */
export type SparklineType = "ms" | "percent"

// Component

/**
 * Time-series sparkline with a light coordinate grid. Hovering a point on the
 * X axis shows its exact Y value.
 */
export const Sparkline: FC<SparklineProps> = ({
  points,
  color = "var(--theme-elevation-800)",
  cursorColor = "var(--theme-elevation-400)",
  tickColor = "var(--theme-elevation-800)",
  tooltipBackground = "var(--theme-elevation-0)",
  gridColor = "var(--theme-elevation-150)",
  fill = false,
  yKind = "percent",
  range = yKind === "percent" ? { min: 0, max: 100 } : undefined,
}) => {
  // Normalization

  // - Points

  points = points
    .filter(p => Number.isFinite(p.value))
    .toSorted((a, b) => a.at.getTime() - b.at.getTime())

  // - Range

  if (range?.pad != null) {
    const values = points.map(p => p.value)
    const max = Math.max(...values)
    if (Number.isFinite(max)) range = { min: range.min, max: Math.max(range.max, max + range.pad) }
  }

  // Calculations

  const spanMs = (points.at(-1)?.at.getTime() ?? 0) - (points[0]?.at.getTime() ?? 0)
  const rows = points.map(p => ({
    at: p.at.getTime(),
    value: p.value,
  }))
  const yTicks = range != null ? [range.min, (range.min + range.max) / 2, range.max] : undefined
  const axisTick = { fill: tickColor, fontSize: 11 } as const

  // Formatters

  const formatYTick = useCallback(
    (value: number) => (yKind === "percent" ? `${value}%` : ms(value, { precision: 1 })),
    [yKind]
  )

  const formatTimeline = useCallback(
    (at: ReactNode) =>
      typeof at === "number"
        ? new Date(at).toLocaleTimeString(undefined, {
            hour: "2-digit",
            hour12: false,
            minute: "2-digit",
            ...(spanMs < 120_000 ? { second: "2-digit" } : {}),
          })
        : "",
    [spanMs]
  )

  /** Recharts prepends the series name unless the formatter returns `[label, name]`. */
  const formatYExact = useCallback(
    (value: unknown) => {
      if (value == null) return [emptyString, ""] as const
      const numeric = typeof value === "number" ? value : Number(value)
      if (!Number.isFinite(numeric)) return [emptyString, ""] as const
      const label = yKind === "percent" ? formatPercent(numeric) : ms(numeric, { precision: 1 })
      return [label, ""] as const
    },
    [yKind]
  )

  // Rendering

  return (
    <div className="cutticat-monitor-sparkline">
      <ComposedChart
        data={rows}
        margin={{ bottom: 0, left: 0, right: 8, top: 8 }}
        style={{ height: "100%", width: "100%" }}
        responsive
      >
        <CartesianGrid stroke={gridColor} vertical={false} />

        <XAxis
          axisLine={false}
          dataKey="at"
          domain={["dataMin", "dataMax"]}
          height={24}
          minTickGap={32}
          tick={axisTick}
          tickFormatter={formatTimeline}
          tickLine={false}
          type="number"
        />

        <YAxis
          allowDataOverflow={range != null}
          axisLine={false}
          domain={range == null ? ["auto", "auto"] : [range.min, range.max]}
          tick={axisTick}
          tickFormatter={formatYTick}
          tickLine={false}
          {...(yTicks == null ? {} : { ticks: yTicks })}
          width={44}
        />

        <Tooltip
          contentStyle={{
            backgroundColor: tooltipBackground,
            border: `1px solid ${gridColor}`,
            borderRadius: 4,
            color: tickColor,
            fontSize: 12,
            padding: "6px 8px",
          }}
          cursor={{ stroke: cursorColor }}
          formatter={formatYExact}
          labelFormatter={formatTimeline}
          isAnimationActive={false}
          itemStyle={{ color: tickColor, fontSize: 12 }}
          labelStyle={{ color: tickColor, fontSize: 11 }}
          separator=""
        />

        {fill && (
          <Area
            dataKey="value"
            dot={false}
            fill={color}
            fillOpacity={0.18}
            isAnimationActive={false}
            stroke="none"
            tooltipType="none"
          />
        )}

        <Line
          activeDot={{ r: 3, strokeWidth: 0 }}
          dataKey="value"
          dot={false}
          isAnimationActive={false}
          stroke={color}
          strokeWidth={1.5}
        />
      </ComposedChart>
    </div>
  )
}
