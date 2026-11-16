import type { FC } from "react"
import { clsx } from "clsx"
import { Activity, Pause } from "lucide-react"
import { Button } from "@payloadcms/ui"
import type { FullyUndefinable } from "@cutticat/types"
import { useTranslation } from "#/hooks/index.ts"

// Types

/** Props for {@link LiveButton}. */
export type LiveButtonProps = {
  /** When `true`, polling is running. */
  live: boolean
  /** Toggle live polling. */
  onLiveChange: (live: boolean) => void
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
}>

// Constants

const baseClass = "cutticat-monitor-live-button"

// Component

/** Start or pause snapshot polling. */
export const LiveButton: FC<LiveButtonProps> = ({ className, live, onLiveChange }) => {
  const { t } = useTranslation()
  const Icon = live ? Activity : Pause

  return (
    <Button
      buttonStyle={live ? "primary" : "secondary"}
      className={clsx(baseClass, className)}
      extraButtonProps={{ "aria-pressed": live }}
      icon={<Icon aria-hidden size={14} strokeWidth={2} />}
      iconPosition="left"
      margin={false}
      onClick={() => onLiveChange(!live)}
      size="small"
      type="button"
    >
      {live ? t("live") : t("paused")}
    </Button>
  )
}
