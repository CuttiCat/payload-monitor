"use client"

import { useCallback, type FC, type PropsWithChildren } from "react"
import { clsx } from "clsx"
import {
  Box,
  Clock,
  Cpu,
  Hexagon,
  MemoryStick,
  Package,
  Server,
  Zap,
  type LucideIcon,
} from "lucide-react"
import { Banner, ShimmerEffect } from "@payloadcms/ui"
import { ms } from "@cutticat/ms"
import type { FullyUndefinable } from "@cutticat/types"
import { Card } from "#/components/client/cards/Card/index.tsx"
import { DiskItem } from "#/components/client/cards/DisksCard/DiskItem/index.tsx"
import { Fact, Icon } from "#/components/client/primitives/index.ts"
import "#/components/client/shared.css"
import { useSnapshots, useTranslation } from "#/hooks/index.ts"
import { formatBytes, formatLoad, formatPercent, usagePercent } from "#/utils/index.ts"
import "./index.css"

// Types

/** Props for {@link WidgetClient}. */
export type WidgetClientProps = {
  /** Relative admin API path of the monitor endpoint, e.g. `/api/cutticat/monitor`. */
  apiPath: string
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

type Kpi = Row & {
  hint: string
}

// Constants

const baseClass = "cutticat-monitor-widget"

// Component

/**
 * Dashboard widget: section heading, then current numbers for CPU, memory, event loop,
 * process, host, and disks. Polls every 5 seconds. No history, interval control, or charts.
 */
export const WidgetClient: FC<WidgetClientProps> = ({ apiPath, className }) => {
  // State

  const { t } = useTranslation()

  const WidgetFrame = useCallback(
    ({ children }: PropsWithChildren) => (
      <div className={clsx(baseClass, className)}>
        <h2 className={`${baseClass}__label`}>{t("navLabel")}</h2>
        <Card>{children}</Card>
      </div>
    ),
    [className, t]
  )

  const { error, snapshots } = useSnapshots(apiPath, { historyLimit: 1 })
  const snapshot = snapshots.at(-1)?.value

  // Rendering

  // - Skeleton rendering

  if (snapshot == null && error == null)
    return (
      <WidgetFrame>
        <ShimmerEffect height={8} width="100%" />
      </WidgetFrame>
    )

  // - Error rendering

  if (snapshot == null)
    return (
      <WidgetFrame>
        <Banner type="error">{error ?? t("requestFailed")}</Banner>
      </WidgetFrame>
    )

  // - KPI collecting

  const kpis: Kpi[] = []

  if (snapshot.cpu != null) {
    const cpuHints = [t("cores", { count: snapshot.cpu.count })]

    if (snapshot.cpu.load != null) cpuHints.push(`${t("load")} ${formatLoad(snapshot.cpu.load)}`)

    kpis.push({
      key: "cpu",
      icon: Cpu,
      label: t("cpu"),
      value: formatPercent(snapshot.cpu.percent),
      hint: cpuHints.join(" · "),
    })
  }

  if (snapshot.memory != null)
    kpis.push({
      key: "memory",
      icon: MemoryStick,
      label: t("memory"),
      value: formatBytes(snapshot.memory.used),
      hint: `${formatBytes(snapshot.memory.total)} · ${formatPercent(usagePercent(snapshot.memory))}`,
    })

  if (snapshot.eventLoop != null)
    kpis.push({
      key: "eventLoop",
      icon: Zap,
      label: t("eventLoop"),
      value: ms(snapshot.eventLoop.mean, { precision: 1 }),
      hint: `${ms(snapshot.eventLoop.max, { precision: 1 })} ${t("max")}`,
    })

  if (snapshot.process != null)
    kpis.push({
      key: "process",
      icon: Box,
      label: t("process"),
      value: formatBytes(snapshot.process.rss),
      hint: `${t("heap")} ${formatPercent(usagePercent(snapshot.process.heap))}`,
    })

  // - Facts collecting

  const { host } = snapshot
  const facts: Row[] = []

  if (host != null) {
    facts.push({
      icon: Server,
      key: "host",
      label: t("hostname"),
      value: host.hostname,
    })

    facts.push({
      icon: Hexagon,
      key: "node",
      label: "Node",
      value: host.node,
    })

    if (host.payload != null)
      facts.push({
        icon: Package,
        key: "payload",
        label: "Payload",
        value: host.payload,
      })
  }

  // - Card rendering

  const disks = snapshot.disks ?? []
  const hasFooter = host != null || disks.length > 0

  return (
    <WidgetFrame>
      {error && <Banner type="error">{error}</Banner>}

      {kpis.length > 0 && (
        <div
          className={`${baseClass}__kpis`}
          style={{ gridTemplateColumns: `repeat(${kpis.length}, minmax(0, 1fr))` }}
        >
          {kpis.map(kpi => (
            <div className={`${baseClass}__kpi`} key={kpi.key}>
              <div className={`${baseClass}__kpi-label`}>
                <Icon icon={kpi.icon} />
                <div className="cutticat-monitor-hint">{kpi.label}</div>
              </div>
              <div className={`${baseClass}__kpi-value`}>{kpi.value}</div>
              <div className="cutticat-monitor-hint">{kpi.hint}</div>
            </div>
          ))}
        </div>
      )}

      {hasFooter && (
        <div className={`${baseClass}__footer`}>
          {host && <Fact icon={Clock} label={t("uptime")} value={ms(host.uptime)} />}

          {facts.length > 0 && (
            <div className={`${baseClass}__facts`}>
              {facts.map(fact => (
                <Fact icon={fact.icon} key={fact.key} label={fact.label} value={fact.value} />
              ))}
            </div>
          )}

          {disks.length > 0 && (
            <div className={`${baseClass}__disks`}>
              {disks.map(disk => (
                <DiskItem disk={disk} key={disk.path} />
              ))}
            </div>
          )}
        </div>
      )}
    </WidgetFrame>
  )
}
