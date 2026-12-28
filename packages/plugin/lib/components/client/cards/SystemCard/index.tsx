import { clsx } from "clsx"
import { Clock, Hexagon, type LucideIcon, Package, Server } from "lucide-react"
import type { FC } from "react"
import { ms } from "@cutticat/ms"
import type { FullyUndefinable } from "@cutticat/types"
import { Fact } from "#/components/client/primitives/index.ts"
import "#/components/client/shared.css"
import { useTranslation } from "#/hooks/index.ts"
import type { HostSnapshot } from "#/schemas/index.ts"
import { Card } from "../Card/index.tsx"
import "./index.css"

// Types

/** Props for {@link SystemCard}. */
export type SystemCardProps = {
  /** Hostname, platform, architecture, runtime versions, and uptime. */
  host: HostSnapshot
} & FullyUndefinable<{
  /** Extra class names for the root element. */
  className: string
}>

type Row = {
  icon: LucideIcon
  key: string
  label: string
  value: string
}

// Constants

const baseClass = "cutticat-monitor-system-card"

// Component

/** Host identity, runtime versions, and uptime. */
export const SystemCard: FC<SystemCardProps> = ({ className, host }) => {
  const { t } = useTranslation()
  const facts: Row[] = [
    { icon: Clock, key: "hostUptime", label: t("uptime"), value: ms(host.uptime) },
    { icon: Hexagon, key: "node", label: "Node", value: host.node },
  ]

  if (host.payload != null)
    facts.push({ icon: Package, key: "payload", label: "Payload", value: host.payload })

  return (
    <Card className={clsx(baseClass, className)} icon={Server} title={t("system")}>
      <div className={`${baseClass}__hostname cutticat-monitor-hero`} title={host.hostname}>
        {host.hostname}
      </div>

      <div className="cutticat-monitor-hint">{`${host.platform} · ${host.arch}`}</div>

      <div
        className={`${baseClass}__facts`}
        style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}
      >
        {facts.map(fact => (
          <Fact icon={fact.icon} key={fact.key} label={fact.label} value={fact.value} />
        ))}
      </div>
    </Card>
  )
}
