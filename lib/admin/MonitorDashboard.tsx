"use client"

import {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
  type FC,
  type ReactElement,
} from "react"
import {
  monitorDangerPercent,
  monitorPollIntervalMs,
  monitorWarnPercent,
} from "../plugin/constants.js"
import type { MonitorDiskSnapshot, MonitorSnapshot } from "../types.js"
import { formatBytes, formatDuration, formatPercent } from "./format.js"

export type MonitorDashboardProps = {
  apiPath: string
}

function barColor(percent: number): string {
  if (percent >= monitorDangerPercent) return "var(--theme-error-500)"
  if (percent >= monitorWarnPercent) return "var(--theme-warning-500)"
  return "var(--theme-success-500)"
}

const gridStyle: CSSProperties = {
  display: "grid",
  gap: "1rem",
  gridTemplateColumns: "repeat(auto-fit, minmax(16rem, 1fr))",
}

const cardStyle: CSSProperties = {
  background: "var(--theme-elevation-50)",
  border: "1px solid var(--theme-elevation-150)",
  borderRadius: 4,
  padding: "1rem 1.25rem",
}

const titleStyle: CSSProperties = {
  fontSize: "0.85rem",
  fontWeight: 600,
  letterSpacing: "0.04em",
  margin: "0 0 0.75rem",
  textTransform: "uppercase",
}

const metaStyle: CSSProperties = {
  color: "var(--theme-elevation-800)",
  display: "flex",
  flexWrap: "wrap",
  fontSize: "0.8rem",
  gap: "0.35rem 1.25rem",
  marginTop: "1.25rem",
}

function Bar({ percent }: { percent: number }): ReactElement {
  const width = Math.min(100, Math.max(0, percent))
  return (
    <div
      style={{
        background: "var(--theme-elevation-150)",
        borderRadius: 2,
        height: 8,
        margin: "0.5rem 0 0.75rem",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          background: barColor(width),
          height: "100%",
          width: `${width}%`,
        }}
      />
    </div>
  )
}

function diskIsOk(
  disk: MonitorDiskSnapshot
): disk is Exclude<MonitorDiskSnapshot, { error: string }> {
  return !("error" in disk)
}

function DiskBlock({ disk }: { disk: MonitorDiskSnapshot }): ReactElement {
  if (!diskIsOk(disk)) {
    return (
      <div style={{ marginBottom: "0.75rem" }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>{disk.path}</div>
        <div style={{ color: "var(--theme-error-500)", fontSize: "0.85rem" }}>{disk.error}</div>
      </div>
    )
  }
  return (
    <div style={{ marginBottom: "0.75rem" }}>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>{disk.path}</div>
      <Bar percent={disk.percent} />
      <div>
        {formatBytes(disk.used)} / {formatBytes(disk.total)} ({formatPercent(disk.percent)})
      </div>
      <div style={{ color: "var(--theme-elevation-800)", fontSize: "0.8rem" }}>
        inodes {disk.ffree.toLocaleString()} free / {disk.files.toLocaleString()}
      </div>
    </div>
  )
}

/**
 * Polls the monitor endpoint and renders the four metric cards.
 */
export const MonitorDashboard: FC<MonitorDashboardProps> = ({ apiPath }) => {
  // State

  const [snapshot, setSnapshot] = useState<MonitorSnapshot | undefined>()
  const [error, setError] = useState<string | undefined>()

  // Effects

  const load = useCallback(async () => {
    try {
      const response = await fetch(apiPath, { credentials: "include" })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      const data = (await response.json()) as MonitorSnapshot
      setSnapshot(data)
      setError(undefined)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "request failed")
    }
  }, [apiPath])

  useEffect(() => {
    void load()
    const timer = window.setInterval(() => {
      void load()
    }, monitorPollIntervalMs)
    return () => {
      window.clearInterval(timer)
    }
  }, [load])

  // Render

  if (snapshot === undefined && error === undefined) {
    return <p>Loading metrics…</p>
  }

  if (snapshot === undefined) {
    return <p style={{ color: "var(--theme-error-500)" }}>{error}</p>
  }

  const cpuPercentLabel =
    snapshot.cpu.percent === undefined ? "—" : formatPercent(snapshot.cpu.percent)

  return (
    <div>
      {error !== undefined ? <p style={{ color: "var(--theme-error-500)" }}>{error}</p> : undefined}
      <div style={gridStyle}>
        <section style={cardStyle}>
          <h2 style={titleStyle}>Memory</h2>
          <Bar percent={snapshot.memory.percent} />
          <div>
            {formatBytes(snapshot.memory.used)} / {formatBytes(snapshot.memory.total)} (
            {formatPercent(snapshot.memory.percent)})
          </div>
          <div style={{ marginTop: "0.75rem", fontSize: "0.85rem" }}>
            Process RSS {formatBytes(snapshot.process.rss)} · heap{" "}
            {formatBytes(snapshot.process.heapUsed)} / {formatBytes(snapshot.process.heapTotal)}
          </div>
        </section>
        <section style={cardStyle}>
          <h2 style={titleStyle}>CPU</h2>
          {snapshot.cpu.percent === undefined ? undefined : <Bar percent={snapshot.cpu.percent} />}
          <div>
            {cpuPercentLabel} · {snapshot.cpu.count} cores
          </div>
          {snapshot.cpu.load === undefined ? undefined : (
            <div style={{ marginTop: "0.75rem", fontSize: "0.85rem" }}>
              load {snapshot.cpu.load.one.toFixed(2)} / {snapshot.cpu.load.five.toFixed(2)} /{" "}
              {snapshot.cpu.load.fifteen.toFixed(2)}
            </div>
          )}
        </section>
        <section style={cardStyle}>
          <h2 style={titleStyle}>Disk</h2>
          {snapshot.disks.map(disk => (
            <DiskBlock disk={disk} key={disk.path} />
          ))}
        </section>
        <section style={cardStyle}>
          <h2 style={titleStyle}>Uptime</h2>
          <div>Host {formatDuration(snapshot.os.uptime)}</div>
          <div style={{ marginTop: "0.5rem" }}>
            Process {formatDuration(snapshot.process.uptime)}
          </div>
          <div style={{ marginTop: "0.75rem", fontSize: "0.85rem" }}>
            event loop {snapshot.eventLoop.meanMs.toFixed(1)} ms mean /{" "}
            {snapshot.eventLoop.maxMs.toFixed(1)} ms max
          </div>
        </section>
      </div>
      <div style={metaStyle}>
        <span>Node {snapshot.os.node}</span>
        <span>Payload {snapshot.os.payload}</span>
        <span>
          {snapshot.os.platform}/{snapshot.os.arch}
        </span>
        <span>{snapshot.os.hostname}</span>
      </div>
    </div>
  )
}
