# @cutticat/payload-monitor

Live host metrics in the [Payload CMS](https://payloadcms.com/) 3 admin panel: memory, CPU, disk,
and uptime. Each request is a fresh snapshot — nothing is stored.

## Contents

- [Overview](#overview)
- [Installation](#installation)
- [Quick start](#quick-start)
- [API](#api)
- [Documentation](#documentation)
- [Requirements](#requirements)

## Overview

The plugin adds a **Monitor** page to the admin sidebar (`/admin/monitor`) and a GET endpoint at
`/api/cutticat-monitor` (logged-in users only). Numbers come from Node (`os`, `fs.statfs`,
`process`, `perf_hooks`). No extra mount, sidecar, or npm metrics package.

On a typical Linux Docker host those calls already describe the machine: `/proc` is the kernel,
`statfs` on a volume is the backing disk. The first CPU sample has no interval yet, so
`cpu.percent` is omitted until the next poll (every 5 seconds in the UI).

## Installation

```bash
pnpm add @cutticat/payload-monitor
```

Peers: `payload`, `@payloadcms/next`, `@payloadcms/ui`, `react`, `react-dom` (Payload 3.62–3.x).

After adding the plugin, regenerate the admin import map:

```bash
pnpm payload generate:importmap
```

## Quick start

```typescript
import { buildConfig } from "payload"
import { payloadMonitorPlugin } from "@cutticat/payload-monitor"

export default buildConfig({
  // ...
  plugins: [
    payloadMonitorPlugin({
      disks: ["./data"],
    }),
  ],
})
```

`disks` defaults to `[process.cwd()]`. Point it at the directory that actually holds uploads or the
database files.

## API

```typescript
import {
  collectMonitorSnapshot,
  payloadMonitorPlugin,
} from "@cutticat/payload-monitor"
import type { MonitorSnapshot, PayloadMonitorPluginOptions } from "@cutticat/payload-monitor"
```

| Export | Role |
| --- | --- |
| `payloadMonitorPlugin(options?)` | Payload plugin: endpoint, view, nav link, en/ru labels |
| `collectMonitorSnapshot(options?)` | Same snapshot the endpoint returns, without HTTP |
| `PayloadMonitorPluginOptions` | `{ disks?: string[] }` |
| `MonitorSnapshot` | JSON body of `GET /api/cutticat-monitor` |

Admin components live at `@cutticat/payload-monitor/rsc` (view and nav) and
`@cutticat/payload-monitor/client` (dashboard). The plugin registers them; do not import them from
application code.

## Documentation

- [Project structure](./documents/STRUCTURE.md)
- [Scripts](./documents/SCRIPTS.md)
- [Style guide](./documents/STYLE_GUIDE.md)
- [Contributing](./documents/CONTRIBUTING.md)

## Requirements

- Node.js >= 22.0.0
- pnpm >= 10.17.0
- Payload CMS 3.62 or later (3.x)
