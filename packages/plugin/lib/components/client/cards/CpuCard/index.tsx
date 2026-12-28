import { clsx } from "clsx"
import { Cpu } from "lucide-react"
import type { FC } from "react"
import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { Sparkline } from "#/components/client/primitives/index.ts"
import "#/components/client/shared.css"
import { useTranslation } from "#/hooks/index.ts"
import type { CpuSnapshot } from "#/schemas/index.ts"
import { formatLoad, formatPercent, type Sample, samplesToPoints } from "#/utils/index.ts"
import { Card } from "../Card/index.tsx"

// Types

/** Props for {@link CpuCard}. */
export type CpuCardProps = {
  /** CPU readings, oldest first. Latest hero and hint are `samples.at(-1)`. */
  samples: DeepReadonly<Sample<CpuSnapshot>[]>
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
}>

// Constants

const baseClass = "cutticat-monitor-cpu-card"

// Component

/** Host CPU percent with a sparkline, core count, and load averages. */
export const CpuCard: FC<CpuCardProps> = ({ className, samples }) => {
  const { t } = useTranslation()
  const cpu = samples.at(-1)?.value

  if (cpu == null) return null

  return (
    <Card className={clsx(baseClass, className)} icon={Cpu} title={t("cpu")}>
      <div className="cutticat-monitor-hero">{formatPercent(cpu.percent)}</div>
      <div className="cutticat-monitor-hint">
        {t("cores", { count: cpu.count })}
        {cpu.load && ` · ${t("load")} ${formatLoad(cpu.load)}`}
      </div>
      <Sparkline
        color="var(--theme-success-500)"
        points={samplesToPoints(samples, c => c.percent)}
      />
    </Card>
  )
}
