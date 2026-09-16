import type { FC, ReactNode } from "react"
import { clsx } from "clsx"
import type { LucideIcon } from "lucide-react"
import type { FullyUndefinable } from "@cutticat/types"
import { Icon } from "@/components/client/primitives/index.js"
import "./index.css"

// Types

/** Props for {@link Card}. */
export type CardProps = {
  /** Heading shown in the title row. */
  title: string
  /** Body under the title. */
  children: ReactNode
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
  /** Lucide icon before the title. */
  icon: LucideIcon
}>

// Constants

const baseClass = "cutticat-monitor-card"

// Component

/** Titled metric card. */
export const Card: FC<CardProps> = ({ children, className, icon, title }) => (
  <section className={clsx(baseClass, className)}>
    <div className={`${baseClass}__title-row`}>
      {icon && <Icon icon={icon} />}
      <h2 className={`${baseClass}__title`}>{title}</h2>
    </div>
    {children}
  </section>
)
