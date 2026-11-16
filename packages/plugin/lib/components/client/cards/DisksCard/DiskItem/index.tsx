import type { FC } from "react"
import { clsx } from "clsx"
import { Banner } from "@payloadcms/ui"
import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { Path, UsageBar } from "#/components/client/primitives/index.ts"
import type { DiskSnapshot } from "#/schemas/index.ts"
import { formatBytes, formatPercent, usagePercent } from "#/utils/index.ts"
import "./index.css"

// Types

/** Props for {@link DiskItem}. */
export type DiskItemProps = {
  /** One configured disk path. */
  disk: DeepReadonly<DiskSnapshot>
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
}>

// Constants

const baseClass = "cutticat-monitor-disk-item"

// Component

/** One configured disk path: space bar, bytes, and inode occupancy. */
export const DiskItem: FC<DiskItemProps> = ({ className, disk }) => {
  const header = <Path copy path={disk.path} />

  if ("error" in disk)
    return (
      <div className={clsx(baseClass, className)}>
        {header}
        <Banner type="error">{disk.error}</Banner>
      </div>
    )

  const { inodes, space } = disk
  const spacePercent = usagePercent(space)
  const inodePercent = usagePercent(inodes)

  return (
    <div className={clsx(baseClass, className)}>
      {header}
      <UsageBar compact percent={spacePercent} />
      <div className={`${baseClass}__meta`}>
        <span>
          {formatBytes(space.used)} / {formatBytes(space.total)} ({formatPercent(spacePercent)})
        </span>
        <span>
          inode {inodes.used.toLocaleString()} / {inodes.total.toLocaleString()} (
          {formatPercent(inodePercent)})
        </span>
      </div>
    </div>
  )
}
