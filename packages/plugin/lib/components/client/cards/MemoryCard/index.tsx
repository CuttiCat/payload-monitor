import type { FC } from "react"
import { clsx } from "clsx"
import { MemoryStick } from "lucide-react"
import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { Sparkline } from "#/components/client/primitives/index.ts"
import "#/components/client/shared.css"
import { useTranslation } from "#/hooks/index.ts"
import type { BytesUsage } from "#/schemas/index.ts"
import {
  formatBytes,
  formatPercent,
  samplesToPoints,
  usagePercent,
  type Sample,
} from "#/utils/index.ts"
import { Card } from "../Card/index.tsx"

// Types

/** Props for {@link MemoryCard}. */
export type MemoryCardProps = {
  /** RAM readings, oldest first. Latest hero and hint are `samples.at(-1)`. */
  samples: DeepReadonly<Sample<BytesUsage>[]>
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
}>

// Constants

const baseClass = "cutticat-monitor-memory-card"

// Component

/** Host RAM occupancy with a sparkline. */
export const MemoryCard: FC<MemoryCardProps> = ({ className, samples }) => {
  const { t } = useTranslation()
  const memory = samples.at(-1)?.value

  if (memory == null) return null

  return (
    <Card className={clsx(baseClass, className)} icon={MemoryStick} title={t("memory")}>
      <div className="cutticat-monitor-hero">{formatBytes(memory.used)}</div>
      <div className="cutticat-monitor-hint">
        {formatBytes(memory.total)} · {formatPercent(usagePercent(memory))}
      </div>
      <Sparkline
        color="var(--theme-success-500)"
        fill
        points={samplesToPoints(samples, usagePercent)}
      />
    </Card>
  )
}
