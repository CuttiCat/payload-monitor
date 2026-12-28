import { clsx } from "clsx"
import { Zap } from "lucide-react"
import type { FC } from "react"
import { ms } from "@cutticat/ms"
import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { Sparkline } from "#/components/client/primitives/index.ts"
import "#/components/client/shared.css"
import { useTranslation } from "#/hooks/index.ts"
import type { EventLoopSnapshot } from "#/schemas/index.ts"
import { type Sample, samplesToPoints } from "#/utils/index.ts"
import { Card } from "../Card/index.tsx"

// Types

/** Props for {@link EventLoopCard}. */
export type EventLoopCardProps = {
  /** Lag readings, oldest first. Latest hero and hint are `samples.at(-1)`. */
  samples: DeepReadonly<Sample<EventLoopSnapshot>[]>
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
}>

// Constants

const baseClass = "cutticat-monitor-event-loop-card"

// Component

/** Event-loop lag with a sparkline. */
export const EventLoopCard: FC<EventLoopCardProps> = ({ className, samples }) => {
  const { t } = useTranslation()
  const eventLoop = samples.at(-1)?.value

  if (eventLoop == null) return null

  const points = samplesToPoints(samples, ({ mean }) => mean)

  return (
    <Card className={clsx(baseClass, className)} icon={Zap} title={t("eventLoop")}>
      <div className="cutticat-monitor-hero">{ms(eventLoop.mean, { precision: 1 })}</div>
      <div className="cutticat-monitor-hint">
        {t("max")} {ms(eventLoop.max, { precision: 1 })}
      </div>
      <Sparkline
        color="var(--theme-warning-500)"
        points={points}
        range={{ min: 0, max: 50, pad: 10 }}
        yKind="ms"
      />
    </Card>
  )
}
