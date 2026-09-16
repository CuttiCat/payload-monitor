import type { FC } from "react"
import { clsx } from "clsx"
import { RefreshCw } from "lucide-react"
import { Button } from "@payloadcms/ui"
import type { FullyUndefinable } from "@cutticat/types"
import { useTranslation } from "@/hooks/index.js"

// Types

/** Props for {@link RefreshButton}. */
export type RefreshButtonProps = {
  /** Fetch one snapshot now. */
  onRefresh: () => void
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
}>

// Constants

const baseClass = "cutticat-monitor-refresh-button"

// Component

/** Fetch one snapshot without waiting for the poll interval. */
export const RefreshButton: FC<RefreshButtonProps> = ({ className, onRefresh }) => {
  const { t } = useTranslation()

  return (
    <Button
      buttonStyle="secondary"
      className={clsx(baseClass, className)}
      icon={<RefreshCw aria-hidden size={14} strokeWidth={2} />}
      iconPosition="left"
      margin={false}
      onClick={onRefresh}
      size="small"
      type="button"
    >
      {t("refresh")}
    </Button>
  )
}
