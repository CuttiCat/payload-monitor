# Playground structure

> File and directory organization of `@cutticat/payload-monitor-dev` (`packages/dev`).

## Contents

- [Overview](#overview)
- [Package directory](#package-directory)
- [Configuration](#configuration)

## Overview

Private Next.js + Payload 3 app. Layout matches other CuttiCat Payload sites (`src/app`,
`src/payload`, `src/lib`) without their product code. It depends on
`@cutticat/payload-monitor` via `workspace:*` as an injected copy of `packages/plugin`, built
output included (see [Configuration](#configuration)).

## Package directory

- `packages/dev/`
  - `src/`
    - `app/(payload)/` — admin UI and REST (`/api/[...slug]`)
      - `admin/importMap.js` — Payload import map (generated)
      - `admin/[[...segments]]/` — admin catch-all
    - `app/(frontend)/` — redirects `/` to `/admin`
    - `payload/`
      - `config.ts` — SQLite, Users, monitor plugin, all Payload admin languages
      - `collections/` — `Users` (auth, `role`: `admin` or `editor`)
      - `plugins/` — `monitor` wrapper
      - `types.ts` — generated Payload types (committed)
    - `lib/paths.ts` — `src/`, `data/`, plugin directory
  - `data/` — SQLite (`payload.db`, gitignored except `.gitkeep`)
  - `next.config.ts` — `withPayload`
  - `tsconfig.json` — `@/*` → `./src/*`, `@payload-config` → `src/payload/config.ts`
  - `.next/` — Next cache (gitignored)
  - `documents/` — this file and SCRIPTS
  - `README.md`
  - `package.json`

## Configuration

- **src/payload/config.ts** — seeds an admin and an editor on boot; plugin via
  `src/payload/plugins/monitor.ts` with `access: isAdmin`; `disks` are `data/` and
  `packages/plugin`; the monitor widget is pinned on the home dashboard; admin i18n loads every
  Payload language pack from `@payloadcms/translations/all`
- **package.json** `dependenciesMeta` — the plugin is injected: with a plain workspace link it would
  load its own TypeScript 7 build of `@payloadcms/ui`, the admin would run two copies of it, and the
  plugin components would find the admin context empty and fail
- **tsconfig.json** — TypeScript 6 (Next.js needs the TypeScript JS API); paths without
  `baseUrl`, which TypeScript 6 deprecates; Next `jsx: react-jsx`; `next-env.d.ts` excluded so
  `tsc --noEmit` does not need `.next`
