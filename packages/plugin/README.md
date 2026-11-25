# @cutticat/payload-monitor

Live memory, CPU, disk, and uptime in the [Payload CMS](https://payloadcms.com/) 3 admin. The
Monitor page draws sparklines while you watch. The dashboard widget shows the latest numbers next
to your collections. Admin users can `GET` the same snapshot. Each reading comes from the Node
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
- [Migrating from 3.x](#migrating-from-3x)
- [Extending](#extending)
- [API](#api)
- [Documentation](#documentation)
- [Development](#development)
- [Requirements](#requirements)

## Overview

`monitorPlugin()` registers three things:

- A sidebar page at `/admin/cutticat/monitor`
- A dashboard widget you can pin on the home screen
- `GET /api/cutticat/monitor` for admin users

`access` decides who gets all three. A user with no readable domain sees none of them.

The page, the nav link, and the widget follow the admin language. Switch the locale and the copy
switches with it. See [Languages](#languages) to replace a string.

Disks default to `[process.cwd()]`. Point them at the directory that holds uploads or the database
files. Close the monitor to a role, hide one domain from it, or turn a domain off. When you want
your own screen, swap the view, the nav link, or the widget and keep the same endpoint.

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

Peers: `payload`, `@payloadcms/next`, `@payloadcms/translations`, `@payloadcms/ui` (Payload
3.80–3.x), `next` (15 or later), `react`, `react-dom`.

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

Open the admin. **Monitor** is in the sidebar, and the endpoint answers. Admin users see every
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

The monitor is for admin users only: users of the `admin.user` collection. Users of any other
auth collection, such as site customers, get 403 from the endpoint whatever `access` says. By
default every admin user sees every domain. `access` narrows that per request. It takes the
same `({ req })` argument as Payload access, so a check that returns a boolean, like a typical
`isAdmin`, fits as is. Only `true` opens: a `Where` query from a collection access function
closes the monitor.

Metrics for admins only:

```typescript
monitorPlugin({
  access: ({ req }) => req.user?.role === "admin",
})
```

Per domain, pass a map. `false` turns a domain off, a function decides for this user, and a
missing key stays readable:

```typescript
monitorPlugin({
  access: {
    host: false,
    disks: ({ req }) => req.user?.role === "admin",
  },
})
```

The endpoint returns only the domains this user may read. If none are left, the user gets:

- `403` from `GET /api/cutticat/monitor`
- no Monitor link in the sidebar
- the admin 404 on `/admin/cutticat/monitor`, the same page Payload shows for a collection the
  user cannot read
- no widget on the dashboard, and no pinned widget in the default layout

The check runs on every render, so a role change applies on the next page load. Two cases are
outside the plugin's reach. Payload lists every widget under Add widget for everyone, so a user
without access can still add the widget and get an empty cell. A dashboard layout the user has
already saved wins over `defaultLayout`, so a pinned widget stays as an empty cell until they reset
the layout.

The view, nav link, and widget get `access` as a server prop and check it with
`getReadableDomains`. A server component you swap in through `components` gets the prop too and
can run the same check (a client component does not get it):

```tsx
import { getReadableDomains } from "@cutticat/payload-monitor"
import type { ViewProps } from "@cutticat/payload-monitor/components/server"
import { notFound } from "next/navigation"

export async function CustomView({ access, initPageResult: { req } }: ViewProps) {
  if ((await getReadableDomains(access, req)).length === 0) notFound()
  // ...
}
```

The endpoint answers 403 to such a user whether the component checks or not.

### Admin UI

`admin.page` and `admin.widget` register the sidebar page and the dashboard widget (both default
`true`). Pass `widget: { defaultLayout: true }` to pin the widget on the home dashboard of every
user who passes `access`.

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
sidebar, the page heading, and the widget share `navLabel`. Counts use the plural rules of the
language: "1 ядро", "3 ядра", "8 ядер". A language Payload adds later shows the host fallback
language, English by default, until it is translated here.

Replace any string in `i18n.translations` under `cutticat.monitor`. Host strings win over the
built-in copy:

```typescript
i18n: {
  translations: {
    en: {
      cutticat: { monitor: { navLabel: "Metrics" } },
    },
  },
}
```

The copy is built with [`@cutticat/payload-i18n`](https://www.npmjs.com/package/@cutticat/payload-i18n).
In admin code, `monitorTranslations.t(i18n, "navLabel")` translates on the server and
`useTranslation()` from `/hooks` on the client. Languages are JSON files the plugin loads on the
server, only those the host supports; the admin downloads none of them.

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

## Migrating from 3.x

Most configs only need the dependency bump and a fresh `pnpm payload generate:importmap`. The
import map keys are the same, so the command usually has nothing to write.

What users see:

- A user with no readable domain is locked out. In 3.x they still had the page, the nav link,
  and the widget, all empty, and the endpoint answered `200 {}`. Now the endpoint answers 403,
  the page is the admin 404, and the link and the widget are not rendered.
- Only users of the `admin.user` collection can read the monitor. In 3.x any logged-in user
  could `GET` the endpoint, including users of other auth collections such as site customers.
- `admin.widget.defaultLayout` pins the widget only for users who may read it.

Config:

- `access` also takes one function or boolean for every domain. A 3.x map that repeated the same
  check shrinks to one line:

  ```typescript
  // 3.x
  access: {
    cpu: isAdmin,
    disks: isAdmin,
    eventLoop: isAdmin,
    host: isAdmin,
    memory: isAdmin,
    process: isAdmin,
  },

  // 4.x
  access: isAdmin,
  ```

- Only `true` opens a domain. An access function that returns a Payload `Where` query now closes
  it instead of opening it.

Code that goes past `monitorPlugin()`:

- The `access` option type is `PluginAccess` (`MetricAccess | MetricAccessMap`) instead of
  `MetricAccessMap`.
- `createHandler` answers 403 when no domain is readable.
- The view, nav link, and widget are registered as `{ path, serverProps: { access } }` instead of
  bare specifier strings, so a component swapped in through `components` receives `access`. Check
  it with `getReadableDomains` (see [Access](#access)).
- `defaultLayout` is always a function after the plugin runs, even when the host passed an array.
- `ViewClient` and `Toolbar`: the `intervalPresents` prop is now `intervalPresets`. A poll interval
  stored in `localStorage` that is not one of the presets falls back to the default.
- New exports: `getReadableDomains`, `PluginAccess`, `ViewProps`, `NavLinkProps`, `WidgetProps`,
  and `SnapshotDomain` / `snapshotDomains` on `/schemas`.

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
- Translate in a custom view with `monitorTranslations.t(i18n, …)` on the server or
  `useTranslation()` from `/hooks` on the client. Both take the monitor's translation keys.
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
- `PluginAccess` — `access` option: one `MetricAccess` for the whole monitor, or a
  `MetricAccessMap`
- `MetricAccess` — `true` / `false` / `({ req }) => boolean | Promise<boolean>`
- `MetricAccessMap` — `MetricAccess` per snapshot domain; missing keys are readable
- `getReadableDomains(access, req)` — snapshot domains this request may read, in schema order.
  Empty without `req.user` or when `access` closes everything; the built-in surfaces hide then

### HTTP (`.`)

- `createHandler(options?)` — GET handler used by the plugin (`401` without `req.user`, `403`
  when `access` leaves no readable domain)
- `CreateHandlerOptions` — `{ disks?, access? }`

### Constants (`.`)

- `slug` — `"@cutticat/payload-monitor"` (plugin slug and import-map package)
- `endpointPath` — `"/cutticat/monitor"` (under `routes.api`; Payload does not include `/api` here)
- `viewPath` — `"/cutticat/monitor"` (under `routes.admin`)
- `viewKey` — `"cutticatMonitor"` (`admin.components.views`)
- `widgetSlug` — `"cutticat-monitor"` (`admin.dashboard.widgets`)

### i18n (`.`)

- `monitorTranslations` — the `@cutticat/payload-i18n` translations of the admin:
  - `t(i18n, "navLabel")` — translate through a Payload `i18n`; `cores` needs `{ count }`
  - `lazy("navLabel")` — `({ i18n, t }) => string` for admin options
  - `languages`, `load` — language list and loader of the built-in translations

### Collectors (`/collectors`)

- `collectSnapshot(options?)` — full snapshot; same payload as the endpoint
- `CollectSnapshotOptions` — `{ disks?: string[]; exclude?: CollectSnapshotExclude[] }`
- `CollectSnapshotExclude` — known snapshot key, or any string
- `collectCpu()`, `collectDisks(paths)`, `collectEventLoop()`, `collectHost()`,
  `collectMemory()`, `collectProcess()` — one domain each

### Admin components (`/components/server`)

- `View`, `NavLink`, `Widget` — Server Components for the Payload import map. Each takes the
  plugin `access` as a server prop and hides itself for a user with no readable domain
- `ViewProps`, `NavLinkProps`, `WidgetProps` — Payload props plus `access`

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
- `useTranslation()` — Payload `useTranslation` with `t` scoped to `cutticat.monitor` and
  count variants by the admin language

### Snapshot schemas (`/schemas`)

- `Snapshot`, `SnapshotSchema` — JSON body of `GET /api/cutticat/monitor`
- `SnapshotDomain`, `snapshotDomains` — top-level snapshot keys (`cpu`, `disks`, …) as a type and
  as a list in schema order
- Per-domain `*Schema` / inferred types (`CpuSnapshot`, `DiskSnapshot`, …)
- `Usage` / `BytesUsage` — occupied and total capacity (`total`, `used`)
- `createUsageSchema(unitSchema?)` — the factory behind both: `{ total, used }` with one number
  schema for both fields (non-negative by default)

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

- Node.js >= 24.14.0
- pnpm >= 12.21.0
- Payload CMS 3.80 or later (3.x)
