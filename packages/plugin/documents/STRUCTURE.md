# @cutticat/payload-monitor plugin structure

> File and directory organization of the published `@cutticat/payload-monitor` package
> (`packages/plugin`).

## Contents

- [Overview](#overview)
- [Package directory](#package-directory)
- [Library](#library)
- [Configuration](#configuration)

## Overview

ESM TypeScript library built with [tsdown](https://tsdown.dev/). The package root is the Payload
plugin. Extra subpaths expose schemas, collectors, utils, hooks, and admin components without mixing
Node and RSC graphs.

`lib/` mirrors those entries: `plugin/`, `collectors/`, `schemas/`, `utils/`, `hooks/`,
`components/client/`, `components/server/`. Folder barrels re-export with `export *`.
`lib/index.ts` re-exports `plugin/` only, so
`payload generate:importmap` can load `monitorPlugin` in Node without pulling
`@payloadcms/ui` CSS.

## Package directory

- `packages/plugin/`
  - `lib/` — library source
    - `index.ts` — `@cutticat/payload-monitor` (plugin)
    - `plugin/` — `monitorPlugin` with its options, HTTP handler, route constants
      - `access/` — `getReadableDomains` in `functions.ts`, the access rule types in `types.ts`
      - `i18n/` — `@cutticat/payload-i18n` translations and their language files
        - `translations.ts` — `monitorTranslations`: namespace, language list, loader
        - `languages/` — one JSON file per Payload language; `plugin.ts` loads them on the server
    - `collectors/` — `collectSnapshot` and per-domain `collect*`
    - `schemas/` — snapshot Zod schemas (`Schema` + inferred type)
      - `usage/` — occupancy factory, unitless usage, bytes usage
    - `utils/` — `format` (percent, bytes, load, `emptyString`), `math` (`usagePercent`), `Sample`
    - `hooks/` — `'use client'` `useSnapshots`, `useTranslation`
    - `components/`
      - `client/` — `'use client'` entry points (`ViewClient`, `WidgetClient`);
        `buttons/`; `cards/`; `chrome/` (`Toolbar`); `primitives/`
        (`Fact`, `Icon`, `Path`, `Sparkline`, `UsageBar`); `selectors/`; colocated `index.css` per
        component (Payload-style folders); `shared.css` for typography
        (`hero`, `hint`); `css.d.ts` (`declare module "*.css"`)
      - `server/` — RSC for the Payload import map (`View`, `NavLink`,
        `Widget`)
  - `tests/` — Node.js test runner, native type stripping; mirrors `lib/` (`plugin/`,
    `collectors/`, `schemas/`, `utils/`)
    - `fixtures/payload/` — SQLite Payload instance for HTTP tests (no Next admin)
      - `types.ts` — generated Payload types (committed)
  - `dist/` — build artifacts (generated, not committed)
  - `documents/` — package STRUCTURE and SCRIPTS (not published; `files` is `dist/**` only)
  - `screenshots/` — Monitor page and dashboard widget, linked from the README (not published)
  - `README.md` — npm package readme
  - `.gitignore` — ignores the packed `LICENSE.txt`
  - `LICENSE.txt` — copied from the git root at `prepack` (gitignored)
  - `package.json`
  - `tsconfig.json`
  - `tsconfig.build.json`
  - `tsdown.config.ts`

## Library

- **`.`** — `monitorPlugin` and the rest of `plugin/`: options, access types and
  `getReadableDomains` (the one check the handler, `defaultLayout`, and the server components
  share), handler, route
  constants, i18n. Default import-map specifiers in `plugin.ts` are string literals; this entry
  does not import `components/`
- **`/collectors`** — `collectSnapshot`, per-domain `collect*`, collector options /
  `exclude`
- **`/schemas`** — snapshot Zod schemas and inferred types. Top-level keys (`SnapshotDomain`,
  listed in `snapshotDomains`) are optional domains (omitted when that block is not collected):
  - `memory` — host RAM
  - `process` — this Node process RSS, heap, and uptime
  - `cpu` — cores, busy percent, load averages
  - `disks` — `statfs` per configured path
  - `eventLoop` — lag since the previous snapshot (resolution subtracted)
  - `host` — identity, runtime versions, and uptime
- **`/utils`** — `Sample<T>` (`{ at, value }`), `samplesToPoints` (finite numeric samples for a
  sparkline), `narrowSnapshotSamples` (one snapshot domain, holes omitted),
  `usagePercent` (`used / total * 100`, or `0` when `total` is `0`),
  `formatPercent` / `formatBytes` / `formatLoad` (`emptyString` when a scalar is not finite).
  Occupancy is not stored on the snapshot; UI and custom views compute it from `Usage` /
  `BytesUsage`
- **`/hooks`** — `useSnapshots` (poll + ring buffer of `Sample<Snapshot>`; default length 1,
  interval `defaultSnapshotsPollIntervalMs` / 5s) and
  `useTranslation` (`useTranslation(monitorTranslations)` from `@cutticat/payload-i18n/client`).
  Client-only (`platform: "browser"`). The client graph still imports the source via
  `#/hooks/index.ts`
- **`/components/client`** — entry points `ViewClient` (view: history +
  sparklines) and `WidgetClient` (widget: current numbers, no charts) sit at the
  folder root. The rest is grouped: `buttons/` (`LiveButton`, `RefreshButton`),
  `cards/` (`Card`, `CpuCard`, `DisksCard`, `SystemCard`, …; sparkline cards take
  `samples` as `Sample<domain>[]`, oldest first; `DiskItem` sits
  under `DisksCard` and stays off the barrel), `chrome/`
  (`Toolbar`), `primitives/` (`Fact`, `Icon`, `Path`,
  `Sparkline` (`SparklinePoint` is `Sample<number>`), `UsageBar`), `selectors/`
  (`PollIntervalSelector`). Public roots accept
  `className`. Each component lives in a folder with `index.tsx` and, when it
  has layout of its own, `index.css`. Typography (`hero`, `hint`; hint is one line with
  ellipsis) is in `shared.css`. Classes are `cutticat-monitor-*` inside `@layer payload-default`.
- **`/components/server`** — `View`, `NavLink`, `Widget` for the import map. Each gets the plugin
  `access` as a server prop and hides itself when `getReadableDomains` is empty (`notFound()` for the
  view, `null` for the link and the widget). Payload passes no `req` to nav components, so
  `NavLink` builds one with `createLocalReq` from `headers()`, host, locale, admin i18n, and
  `user`, like Payload's `initReq`.
  Application code should not import these by hand unless replacing a specifier in `components`
- **Options** — `CollectSnapshotOptions` (`disks?: string[]`,
  `exclude?: CollectSnapshotExclude[]`) for `collectSnapshot`. `PluginOptions` is
  separate: `disks`, `access` (one gate or a per-domain map), `admin.page` / `admin.widget`, and
  `components` (`view`, `navLink`, `widget`)

There is no `@cutticat/payload-monitor/components` barrel. Client and server components are
separate subpaths so a Node import of the plugin cannot evaluate RSC or `'use client'` modules.

## Configuration

- **package.json** `imports` — subpath import `#/*` → `./lib/*`; `lib/` and tests import through
  it, and Node.js, TypeScript and tsdown all resolve it
- **tsconfig.json** — TypeScript 7 for `lib/` and `tests/`; `.ts` import extensions and erasable
  syntax only, so Node.js runs the sources as is; JSX for admin components; `lib` matches the
  `engines.node` floor plus `dom`. The generated fixture `types.ts` is excluded, so its
  `GeneratedTypes` never narrow Payload types for the library
- **tsconfig.build.json** — `lib/` only for the build; `isolatedDeclarations` off for the zod
  schemas
- **tsdown.config.ts** — seven unbundled ESM targets:
  - `lib/index.ts` → `dist/plugin/` (`platform: "node"`)
  - `lib/schemas/index.ts` → `dist/schemas/` (`platform: "neutral"`)
  - `lib/utils/index.ts` → `dist/utils/` (`platform: "neutral"`)
  - `lib/collectors/index.ts` → `dist/collectors/` (`platform: "node"`)
  - `lib/hooks/index.ts` → `dist/hooks/` (`platform: "browser"`)
  - `lib/components/client/index.ts` → `dist/components/client/` (`platform: "browser"`)
  - `lib/components/server/index.ts` → `dist/components/server/` (`platform: "node"`)
  Each graph includes the modules it imports. `'use client'` survives because graphs are not
  bundled. CSS uses tsdown `css.inject` (`@tsdown/css`): unbundled JS keeps
  `import "./index.css"`, and colocated files land next to it. `css.target: false`
  leaves `@layer payload-default` as written. `package.json` `sideEffects` lists `**/*.css`. The rolldown
  plugins `dynamicImportVarsPlugin` and `importGlobPlugin` turn the template `import()` of
  `i18n/languages/*.json` into one import per file and compile each file into a module
  (`languages/<code>.json.js`), so
  every target that includes `translations.ts` carries the languages without copying
- **tsconfig.build.json** — also lists `lib/**/*.json` for the language files
