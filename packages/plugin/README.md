# @cutticat/payload-monitor

Live memory, CPU, disk, and uptime in the [Payload CMS](https://payloadcms.com/) 3 admin. The
Monitor page draws sparklines while you watch. The dashboard widget shows the latest numbers next
to your collections. Logged-in users can `GET` the same snapshot. Each reading comes from the Node
process and is not stored.

Sidebar, cards, and buttons follow the admin language. The built-in copy covers every language
[Payload](https://payloadcms.com/docs/configuration/i18n) supports.

![Monitor page](./screenshots/view.png)

CPU, memory, event loop, and process, plus the host and the disks you configure. Poll every
1–30 seconds, pause, or refresh once.

![Dashboard widget](./screenshots/widget.png)

The same snapshot on the home dashboard: occupancy, uptime, runtime versions, and disk bars.
Numbers only.

## Contents

- [Overview](#overview)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Extending](#extending)
- [API](#api)
- [Documentation](#documentation)
- [Development](#development)
- [Requirements](#requirements)

## Overview

`monitorPlugin()` registers three things:

- A sidebar page at `/admin/cutticat/monitor`
- A dashboard widget you can pin on the home screen
- `GET /api/cutticat/monitor` for logged-in users

The page, the nav link, and the widget follow the admin language. Switch the locale and the copy
switches with it. See [Languages](#languages) to replace a string.

Disks default to `[process.cwd()]`. Point them at the directory that holds uploads or the database
files. Hide a domain from a role, or turn it off. When you want your own screen, swap the view, the
nav link, or the widget and keep the same endpoint.

The open page keeps the last 120 samples in memory and draws them with Recharts. The interval is
1, 2, 5, 10, or 30 seconds (default 5) and is remembered in `localStorage`. The points are not. The
widget is a single reading: CPU, memory, event loop, process, host, and disks.

Numbers come from Node (`os`, `fs.statfs`, `process`, `perf_hooks`). On a typical Linux Docker host
those calls already describe the machine: `/proc` is the kernel, `statfs` on a volume is the backing
disk. The first CPU sample has no interval yet, so `cpu.percent` is omitted until the next poll.
Event-loop `mean` and `max` are lag in that window: histogram delay minus the 20ms sampling
resolution, floored at 0.

Collectors, schemas, and UI are public on `/collectors`, `/schemas`, `/utils`, `/hooks`,
`/components/client`, and `/components/server`. Use them from a job, a health route, or a custom
view. Importing `monitorPlugin` does not load RSC or `'use client'` modules.

## Installation

```bash
pnpm add @cutticat/payload-monitor
```

Peers: `payload`, `@payloadcms/next`, `@payloadcms/translations`, `@payloadcms/ui`, `react`,
`react-dom` (Payload 3.80–3.x).

## Quick start

```typescript
import { buildConfig } from "payload"
import { monitorPlugin } from "@cutticat/payload-monitor"

export default buildConfig({
  // ...
  plugins: [monitorPlugin()],
})
```

Then regenerate the admin import map:

```bash
pnpm payload generate:importmap
```

Open the admin. **Monitor** is in the sidebar, and the endpoint answers. Logged-in users see every
domain. Pin the widget on the home dashboard with `admin.widget.defaultLayout` (see below).

## Configuration

Pass options only when the defaults are wrong.

### Disks

`disks` is the list of filesystem paths measured with `statfs`. Point it at the directory that
actually holds uploads or the database files:

```typescript
monitorPlugin({
  disks: ["./data"],
})
```

### Access

`access` gates snapshot domains per request. `false` turns a domain off; a function decides for
this user. Omitted keys stay visible to every logged-in user:

```typescript
monitorPlugin({
  access: {
    host: false,
    disks: ({ req }) => req.user?.role === "admin",
  },
})
```

### Admin UI

`admin.page` and `admin.widget` register the sidebar page and the dashboard widget (both default
`true`). Pass `widget: { defaultLayout: true }` to pin the widget on the home dashboard.

```typescript
monitorPlugin({
  admin: {
    page: true,
    widget: { defaultLayout: true },
  },
})
```

### Languages

Admin copy ships for every Payload language and follows the locale the user already picked. The
sidebar, the page heading, and the widget share `navLabel`. Replace any string in
`i18n.translations` under `cutticat.monitor`. Host strings win over the built-in table:

```typescript
i18n: {
  translations: {
    en: {
      cutticat: { monitor: { navLabel: "Metrics" } },
    },
  },
}
```

Call it from admin code with `t('cutticat:monitor:navLabel')`, or
`t(toTranslationKey("navLabel"))` if you import the helper.

To type a host `t()` / `useTranslation` the way Payload documents
[custom translations](https://payloadcms.com/docs/configuration/i18n), intersect our
`TranslationsObject` with Payload's built-in table and take `NestedKeysStripped`:

```typescript
import type { NestedKeysStripped } from "@payloadcms/translations"
import { enTranslations } from "@payloadcms/translations/languages/en"
import type { TranslationsObject } from "@cutticat/payload-monitor"

export type CustomTranslationsObject = TranslationsObject & typeof enTranslations
export type CustomTranslationsKeys = NestedKeysStripped<CustomTranslationsObject>
```

### Components

`components` swaps import-map specifiers (`path#ExportName`) for the view, nav link, and widget.
Use this when you replace a surface entirely:

```typescript
monitorPlugin({
  components: {
    view: "/components/CustomView#CustomView",
  },
})
```

## Extending

The package root is the plugin. Collectors, schemas, and UI live on separate subpaths so a Node
import of `monitorPlugin` does not load RSC or `'use client'` modules. Reach for those entries when
you want a second endpoint, a cron snapshot, extra metrics, or a custom view on the same path.

From there:

- Call `collectSnapshot` or a single `collectCpu` / `collectDisks` / … from a job, a
  health route, or a script. Same numbers as the admin page, no HTTP.
- Reuse `createHandler` if you only want to change how the route is mounted.
- Read `endpointPath`, `viewPath`, `viewKey`, `widgetSlug` so a custom view still hits the
  registered route instead of inventing a parallel string.
- Keep extra copy in the `cutticat.monitor` namespace with `toTranslationKey`, `namespace`,
  `translations`, and `TranslationsObject` / `TranslationKeys` / `Languages`.
- Parse JSON with `SnapshotSchema` from `/schemas`, or compose the built-in `/components/client`
  cards in your own dashboard. Occupancy percent is `usagePercent` from `/utils`.
- Poll from a custom `'use client'` view with `useSnapshots` / `useTranslation` from
  `/hooks`.

`ViewClient` still parses the response with `SnapshotSchema`. That schema is a closed
`.partial()` object: unknown keys are stripped, and the built-in cards only render known domains.
Custom metrics you add to a collector will not show up until you swap the view, or compose a view
from `/components/client`.

```typescript
import {
  collectCpu,
  collectSnapshot,
} from "@cutticat/payload-monitor/collectors"

const snapshot = await collectSnapshot({
  disks: ["./data"],
  exclude: ["host"],
})
const cpu = collectCpu()
```

`CollectSnapshotExclude` already accepts any string, so you can list custom keys in
`exclude` before they exist on `Snapshot`. `access` on the plugin is still typed to known snapshot
domains.

## API

### Plugin (`.`)

- `monitorPlugin(options?)` — endpoint, sidebar page, dashboard widget, i18n overlay
- `PluginOptions` — `{ disks?, access?, admin?, components? }`
- `MetricAccess` / `MetricAccessMap` — per-domain `true` / `false` / `(args) => boolean`

### HTTP (`.`)

- `createHandler(options?)` — GET handler used by the plugin (`401` without `req.user`)
- `CreateHandlerOptions` — `{ disks?, access? }`

### Constants (`.`)

- `slug` — `"@cutticat/payload-monitor"` (plugin slug and import-map package)
- `endpointPath` — `"/cutticat/monitor"` (under `routes.api`; Payload does not include `/api` here)
- `viewPath` — `"/cutticat/monitor"` (under `routes.admin`)
- `viewKey` — `"cutticatMonitor"` (`admin.components.views`)
- `widgetSlug` — `"cutticat-monitor"` (`admin.dashboard.widgets`)

### i18n (`.`)

- `namespace` — `["cutticat", "monitor"]`
- `translations` — built-in copy for every Payload `acceptedLanguages` code
- `toTranslationKey("navLabel")` — `"cutticat:monitor:navLabel"`
- `TranslationsObject` — one locale's `cutticat.monitor` tree (Payload
  `DefaultTranslationsObject` / docs `CustomTranslationsObject`)
- `TranslationKeys` — `NestedKeysStripped<TranslationsObject>` (`cutticat:monitor:navLabel`)
- `Languages` — `Record<AcceptedLanguages, TranslationsObject>` (Payload `GenericLanguages`)
- `Namespace` — path `["cutticat", "monitor"]`
- `NamespaceTranslationsObject` — `{ navLabel, live, cpu, … }` at that path
- `NamespaceTranslationKeys` — `navLabel` | `live` | …

### Collectors (`/collectors`)

- `collectSnapshot(options?)` — full snapshot; same payload as the endpoint
- `CollectSnapshotOptions` — `{ disks?: string[]; exclude?: CollectSnapshotExclude[] }`
- `CollectSnapshotExclude` — known snapshot key, or any string
- `collectCpu()`, `collectDisks(paths)`, `collectEventLoop()`, `collectHost()`,
  `collectMemory()`, `collectProcess()` — one domain each

### Admin components (`/components/server`)

- `View`, `NavLink`, `Widget` — Server Components for the Payload import map

Application code should not import these by hand unless you are replacing a specifier in
`components`. Default specifiers are
`@cutticat/payload-monitor/components/server#View` (and the matching nav/widget names).

### Client (`/components/client`)

- `ViewClient` — view: polls, in-memory history, sparklines, disks
- `WidgetClient` — widget: current CPU / memory / event-loop / process / host / disk
  numbers
- `Toolbar` — poll interval, live/pause, refresh
- `PollIntervalSelector` — interval pills (`presets` defaults to
  `pollIntervalSelectorDefaultPresetsMs`), also usable on a custom view
- `LiveButton`, `RefreshButton` — toolbar actions, also usable on a custom view
- `CpuCard`, `MemoryCard`, `EventLoopCard`, `ProcessCard` — take `samples`
  (`Sample<CpuSnapshot>[]` and the matching domain type, oldest first; latest row is the hero)
- `SystemCard`, `DisksCard`, `Card`, `Fact`, `Icon`, `Path`, `Sparkline`, `UsageBar` —
  pieces for a custom view. Each accepts `className`

### Hooks (`/hooks`)

- `useSnapshots(apiPath, options?)` — poll the monitor endpoint; `snapshots` is a ring
  buffer of `Sample<Snapshot>` (`historyLimit`, default 1). Default interval is
  `defaultSnapshotsPollIntervalMs` (5s). Latest reading is `snapshots.at(-1)`
  (`value` is the snapshot)
- `defaultSnapshotsPollIntervalMs` — default poll period (`5000`)
- `useTranslation()` — Payload `useTranslation` with `t()` scoped to `cutticat.monitor`

### Snapshot schemas (`/schemas`)

- `Snapshot`, `SnapshotSchema` — JSON body of `GET /api/cutticat/monitor`
- Per-domain `*Schema` / inferred types (`CpuSnapshot`, `DiskSnapshot`, …)
- `Usage` / `BytesUsage` — occupied and total capacity (`total`, `used`)

### Utils (`/utils`)

- `emptyString` — `"—"`; placeholder when a formatted value is missing
- `formatBytes(value)` — `bytes` package output, or `emptyString` when not finite
- `formatLoad(load)` — `one / five / fifteen` load averages, two decimal places each
- `formatPercent(value)` — one decimal plus `%`, or `emptyString` when not finite
- `narrowSnapshotSamples(snapshots, key)` — samples of one snapshot domain; skips polls that omit it
- `Sample<T>` — `{ at: Date, value: T }`; a value tagged with the time it was recorded
- `samplesToPoints(samples, toNumber)` — finite `{ at, value: number }` in input order; skips holes
- `usagePercent(usage)` — occupancy `used / total * 100`, or `0` when `total` is `0`

The root export is the plugin. Schemas, collectors, utils, hooks, and UI live on the subpaths
above.

## Documentation

- [Project structure](./documents/STRUCTURE.md)
- [Scripts](./documents/SCRIPTS.md)
- [Style guide](../../documents/STYLE_GUIDE.md)
- [Contributing](../../documents/CONTRIBUTING.md)

## Development

The git repository is a pnpm workspace. From the repo root:

```bash
pnpm install
cd packages/plugin
pnpm run build
```

Playground: see [`packages/dev`](../dev). Contributing:
[CONTRIBUTING.md](../../documents/CONTRIBUTING.md).

## Requirements

- Node.js >= 22.18.0
- pnpm >= 10.17.0
- Payload CMS 3.80 or later (3.x)
