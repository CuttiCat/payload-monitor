import type { FC } from "react"
import { clsx } from "clsx"
import { CopyToClipboard } from "@payloadcms/ui"
import type { FullyUndefinable } from "@cutticat/types"
import "./index.css"

// Types

/** Props for {@link Path}. */
export type PathProps = {
  /** Filesystem path. */
  path: string
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
  /** Show a copy-to-clipboard control. */
  copy: boolean
}>

// Constants

const baseClass = "cutticat-monitor-path"

// Component

/** Filesystem path with CSS start-ellipsis and optional copy. */
export const Path: FC<PathProps> = ({ className, copy = false, path }) => (
  <div className={clsx(baseClass, className)}>
    <code className={`${baseClass}__label`} title={path}>
      <span className={`${baseClass}__text`}>{path}</span>
    </code>
    {copy ? <CopyToClipboard value={path} /> : undefined}
  </div>
)
