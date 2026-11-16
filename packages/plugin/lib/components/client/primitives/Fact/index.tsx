import type { FC } from "react"
import { clsx } from "clsx"
import type { LucideIcon } from "lucide-react"
import type { FullyUndefinable } from "@cutticat/types"
import { Icon } from "../Icon/index.tsx"
import "./index.css"

// Types

/** Props for {@link Fact}. */
export type FactProps = {
  /** Lucide icon shown before the text. */
  icon: LucideIcon
  /** Caption above the value. */
  label: string
  /** Primary reading. Truncated with a native tooltip when too long. */
  value: string
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
}>

// Constants

const baseClass = "cutticat-monitor-fact"

// Component

/** Icon, label, and value in one row. */
export const Fact: FC<FactProps> = ({ className, icon, label, value }) => (
  <div className={clsx(baseClass, className)}>
    <Icon icon={icon} />
    <div className={`${baseClass}__text`}>
      <span className={`${baseClass}__label`}>{label}</span>
      <span className={`${baseClass}__value`} title={value}>
        {value}
      </span>
    </div>
  </div>
)
