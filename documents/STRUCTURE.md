# @cutticat/payload-monitor structure

> File and directory organization of `@cutticat/payload-monitor`.

## Contents

- [Overview](#overview)
- [Root directory](#root-directory)
- [Library](#library)
- [Configuration](#configuration)

## Overview

ESM TypeScript library built with [tsdown](https://tsdown.dev/). Collectors and the plugin factory
ship from `lib/index.ts`. The dashboard is a Client Component (`lib/client.ts`); the admin view and
nav link are Server Components (`lib/rsc.ts`) so they can wrap Payload's `DefaultTemplate`.

## Root directory

- `payload-monitor/`
  - `lib/` — library source
    - `index.ts` — public Node API
    - `client.ts` — Client Component export for the dashboard
    - `rsc.ts` — Server Components for the view and nav link
    - `types.ts` — snapshot and options types
    - `collect/` — `os` / `statfs` / event-loop snapshot
    - `plugin/` — endpoint handler and `payloadMonitorPlugin`
    - `admin/` — Monitor view, nav link, dashboard
  - `tests/` — Node.js test runner + tsx
    - `collect/`
    - `plugin/`
    - `fixtures/payload/` — SQLite Payload instance for HTTP tests
  - `documents/` — documentation
  - `dist/` — build artifacts (generated, not committed)
  - `package.json`
  - `tsconfig.json`
  - `tsconfig.build.json`
  - `tsdown.config.ts`
  - `biome.json`
  - `gitflic-ci.yaml`
  - `pnpm-workspace.yaml`
  - `.markdownlint.json`
  - `.editorconfig`
  - `.gitignore`
  - `.cursorignore`
  - `.gitattributes`
  - `.vscode/`
    - `settings.json`
    - `extensions.json`
  - `LICENSE.txt`
  - `README.md`

## Library

- **Public Node API** (`payloadMonitorPlugin`, `collectMonitorSnapshot`, types) — `lib/index.ts`
- **Import-map API** — `@cutticat/payload-monitor/rsc` (`MonitorView`, `MonitorNavLink`) and
  `@cutticat/payload-monitor/client` (`MonitorDashboard`)
- **Options** — only `disks?: string[]`

## Configuration

- **tsconfig.json** — TypeScript for `lib/` and `tests/`; path alias `@/*` → `./lib/*`; JSX for
  admin components
- **tsconfig.build.json** — `lib/` only
- **tsdown.config.ts** — `index` (node) plus unbundled `client` and `rsc` entries so
  `'use client'` on the dashboard stays in its own file
- **biome.json** — lint and format
- **.markdownlint.json** — Markdown line length **100** (MD013); see
  [STYLE_GUIDE.md](STYLE_GUIDE.md#markdown)
- **gitflic-ci.yaml** — lint → test → build → publish on git tag
