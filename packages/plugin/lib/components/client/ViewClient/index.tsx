"use client"

import { Banner, ShimmerEffect } from "@payloadcms/ui"
import { clsx } from "clsx"
import { type FC, useCallback, useEffect, useState } from "react"
import type { FullyUndefinable } from "@cutticat/types"
import {
  CpuCard,
  DisksCard,
  EventLoopCard,
  MemoryCard,
  ProcessCard,
  SystemCard,
} from "#/components/client/cards/index.ts"
import { Toolbar } from "#/components/client/chrome/index.ts"
import { pollIntervalSelectorDefaultPresetsMs } from "#/components/client/selectors/index.ts"
import { defaultSnapshotsPollIntervalMs, useSnapshots, useTranslation } from "#/hooks/index.ts"
import { narrowSnapshotSamples } from "#/utils/index.ts"
import { readStoredPollInterval, writeStoredPollInterval } from "./storage.ts"
import "./index.css"

// Types

/** Props for {@link ViewClient}. */
export type ViewClientProps = {
  /** Relative admin API path of the monitor endpoint, e.g. `/api/cutticat/monitor`. */
  apiPath: string
} & FullyUndefinable<{
  /** Samples kept in the page ring buffer. Defaults to {@link defaultViewClientHistoryLimit}. */
  historyLimit: number
  /**
   * Interval presets, in milliseconds. Defaults to {@link pollIntervalSelectorDefaultPresetsMs}.
   * A stored interval outside the presets falls back to the default interval.
   */
  intervalPresets: readonly number[]
  /** Extra class names for the root element. */
  className: string
}>

// Constants

/** Samples kept in the page ring buffer. */
export const defaultViewClientHistoryLimit = 120

const baseClass = "cutticat-monitor-view"

// Component

/**
 * Monitor view: poll controls, in-memory history, and metric cards.
 */
export const ViewClient: FC<ViewClientProps> = ({
  apiPath,
  className,
  intervalPresets = pollIntervalSelectorDefaultPresetsMs,
  historyLimit = defaultViewClientHistoryLimit,
}) => {
  const { t } = useTranslation()

  // State

  const [intervalMs, setIntervalMs] = useState(defaultSnapshotsPollIntervalMs)
  const [live, setLive] = useState(true)
  const { error, reload, snapshots } = useSnapshots(apiPath, { historyLimit, intervalMs, live })
  const snapshot = snapshots.at(-1)?.value

  // Effects

  useEffect(() => {
    setIntervalMs(readStoredPollInterval(intervalPresets))
  }, [intervalPresets])

  // Handlers

  const handleIntervalChange = useCallback((next: number) => {
    setIntervalMs(next)
    writeStoredPollInterval(next)
  }, [])

  const handleRefresh = useCallback(() => {
    reload()
  }, [reload])

  // Rendering

  if (snapshot == null && error == null) return <ShimmerEffect height={12} width="100%" />
  if (snapshot == null) return <Banner type="error">{error ?? t("requestFailed")}</Banner>

  const { disks, cpu, eventLoop, memory, process, host } = snapshot
  const hasDisks = disks != null && disks.length > 0
  const hasKpis = cpu != null || eventLoop != null || memory != null || process != null

  return (
    <div className={clsx(baseClass, className)}>
      <Toolbar
        intervalMs={intervalMs}
        live={live}
        onIntervalChange={handleIntervalChange}
        onLiveChange={setLive}
        onRefresh={handleRefresh}
        intervalPresets={intervalPresets}
      />

      {error && <Banner type="error">{error}</Banner>}

      {hasKpis && (
        <div className={`${baseClass}__kpis`}>
          {cpu && <CpuCard samples={narrowSnapshotSamples(snapshots, "cpu")} />}
          {memory && <MemoryCard samples={narrowSnapshotSamples(snapshots, "memory")} />}
          {eventLoop && <EventLoopCard samples={narrowSnapshotSamples(snapshots, "eventLoop")} />}
          {process && <ProcessCard samples={narrowSnapshotSamples(snapshots, "process")} />}
        </div>
      )}

      {(host || hasDisks) && (
        <div className={`${baseClass}__pair`}>
          {host && (
            <div className={`${baseClass}__pair-item`}>
              <SystemCard host={host} />
            </div>
          )}

          {hasDisks && (
            <div className={`${baseClass}__pair-item`}>
              <DisksCard disks={disks} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
