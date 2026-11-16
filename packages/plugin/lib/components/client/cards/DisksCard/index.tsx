import type { FC } from "react"
import { clsx } from "clsx"
import { HardDrive } from "lucide-react"
import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { useTranslation } from "#/hooks/index.ts"
import type { DiskSnapshot } from "#/schemas/index.ts"
import { Card } from "../Card/index.tsx"
import { DiskItem } from "./DiskItem/index.tsx"
import "./index.css"

// Types

/** Props for {@link DisksCard}. */
export type DisksCardProps = {
  /** Configured filesystem paths. */
  disks: DeepReadonly<DiskSnapshot[]>
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
}>

// Constants

const baseClass = "cutticat-monitor-disks-card"

// Component

/** Configured filesystem paths: space and inodes. */
export const DisksCard: FC<DisksCardProps> = ({ className, disks }) => {
  const { t } = useTranslation()

  if (disks.length === 0) return null

  return (
    <Card className={clsx(baseClass, className)} icon={HardDrive} title={t("disks")}>
      <div className={`${baseClass}__list`}>
        {disks.map(disk => (
          <DiskItem disk={disk} key={disk.path} />
        ))}
      </div>
    </Card>
  )
}
