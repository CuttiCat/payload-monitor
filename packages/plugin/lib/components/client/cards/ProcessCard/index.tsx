import type { FC } from "react"
import { clsx } from "clsx"
import { Box } from "lucide-react"
import { ms } from "@cutticat/ms"
import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { Sparkline } from "#/components/client/primitives/index.ts"
import "#/components/client/shared.css"
import { useTranslation } from "#/hooks/index.ts"
import type { ProcessSnapshot } from "#/schemas/index.ts"
import {
  formatBytes,
  formatPercent,
  samplesToPoints,
  usagePercent,
  type Sample,
} from "#/utils/index.ts"
import { Card } from "../Card/index.tsx"

// Types

/** Props for {@link ProcessCard}. */
export type ProcessCardProps = {
  /** Process readings, oldest first. Latest hero and hint are `samples.at(-1)`. */
  samples: DeepReadonly<Sample<ProcessSnapshot>[]>
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
}>

// Constants

const baseClass = "cutticat-monitor-process-card"

// Component

/** This Node process: RSS, V8 heap occupancy, and uptime. */
export const ProcessCard: FC<ProcessCardProps> = ({ className, samples }) => {
  const { t } = useTranslation()
  const process = samples.at(-1)?.value

  if (process == null) return null

  const { heap, rss, uptime } = process
  const hint = `${t("heap")} ${formatBytes(heap.used)} / ${formatBytes(heap.total)} · ${formatPercent(usagePercent(heap))} · ${ms(uptime)}`
  const points = samplesToPoints(samples, ({ heap }) => usagePercent(heap))

  return (
    <Card className={clsx(baseClass, className)} icon={Box} title={t("process")}>
      <div className="cutticat-monitor-hero">{formatBytes(rss)}</div>
      <div className="cutticat-monitor-hint" title={hint}>
        {hint}
      </div>
      <Sparkline color="var(--theme-success-500)" fill points={points} />
    </Card>
  )
}
