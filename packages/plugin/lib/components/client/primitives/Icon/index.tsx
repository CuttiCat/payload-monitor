import type { FC } from "react"
import { clsx } from "clsx"
import type { LucideIcon } from "lucide-react"
import type { FullyUndefinable } from "@cutticat/types"
import "./index.css"

// Types

/** Props for {@link Icon}. */
export type IconProps = {
  /** Lucide icon component. */
  icon: LucideIcon
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
  /** CSS color. Defaults to the admin elevation token. */
  color: string
  /** Accessible name. When set, the icon is not `aria-hidden`. */
  label: string
  /** SVG width and height. */
  size: number
  /** SVG stroke width. */
  strokeWidth: number
}>

// Constants

/** Default SVG size in pixels. */
export const iconDefaultSize = 16

/** Default SVG stroke width. */
export const iconDefaultStrokeWidth = 1.75

const baseClass = "cutticat-monitor-icon"

// Component

/** Lucide icon in the admin elevation color. */
export const Icon: FC<IconProps> = ({
  className,
  color,
  icon: Glyph,
  label,
  size = iconDefaultSize,
  strokeWidth = iconDefaultStrokeWidth,
}) => (
  <Glyph
    aria-hidden={label == null}
    {...(label == null ? {} : { "aria-label": label })}
    {...(color == null ? {} : { color })}
    size={size}
    strokeWidth={strokeWidth}
    className={clsx(baseClass, className)}
  />
)
