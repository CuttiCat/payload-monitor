import type { FC, ReactNode } from "react"
import { clsx } from "clsx"
import type { LucideIcon } from "lucide-react"
import type { FullyUndefinable } from "@cutticat/types"
import { Icon } from "@/components/client/primitives/index.js"
import "./index.css"

// Types

/** Props for {@link Card}. */
export type CardProps = {
  /** Card body. */
  children: ReactNode
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
  /** Lucide icon before the title. */
  icon: LucideIcon
  /** Heading in the title row. The row is omitted when this is absent. */
  title: string
}>

// Constants

const baseClass = "cutticat-monitor-card"

// Component

/** Metric card. Pass `title` to show the heading row. */
export const Card: FC<CardProps> = ({ children, className, icon, title }) => (
  <section className={clsx(baseClass, className)}>
    {title != null && (
      <div className={`${baseClass}__title-row`}>
        {icon && <Icon icon={icon} />}
        <h2 className={`${baseClass}__title`}>{title}</h2>
      </div>
    )}
    {children}
  </section>
)
