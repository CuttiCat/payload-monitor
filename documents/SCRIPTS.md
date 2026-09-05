# Package scripts

> Documentation for [`package.json`](../package.json) scripts

## Contents

- [Overview](#overview)
- [Requirements](#requirements)
- [Build](#build)
- [Testing](#testing)
- [Linting and formatting](#linting-and-formatting)

## Overview

Scripts for developing, building, and checking code quality in a `@cutticat/*` library.

## Requirements

- **Node.js**: >= 22.0.0
- **pnpm**: >= 10.17.0

## Build

### `build`

```bash
pnpm run build
```

**Description**: Type-checks TypeScript and builds the library via tsdown  
**Command**: `tsc --noEmit -p ./tsconfig.build.json && tsdown`  
**Output**: Files in `dist/` — `index.mjs` (plugin + collector) and unbundled `client.js` / `rsc.js`
plus `admin/` (dashboard, view, nav)

### `clean`

```bash
pnpm run clean
```

**Description**: Removes build artifacts  
**Command**: `rimraf ./dist ./.tsbuild`

### `typecheck`

```bash
pnpm run typecheck
```

**Description**: Type-checks `lib/` and `tests/` without emitting files  
**Command**: `tsc --noEmit -p ./tsconfig.json`

## Testing

### `test`

```bash
pnpm run test
```

**Description**: Runs tests.

```bash
tsx --tsconfig tsconfig.json --test --test-concurrency=1 --test-force-exit "./tests/**/*.test.ts"
```

`--test-force-exit` is required because the Payload fixture keeps SQLite handles open after the last
assertion.

### `test:watch`

```bash
pnpm run test:watch
```

**Description**: Runs tests in watch mode.

```bash
tsx --tsconfig tsconfig.json --test --test-concurrency=1 --watch "./tests/**/*.test.ts"
```

### `test:coverage`

```bash
pnpm run test:coverage
```

**Description**: Runs tests with coverage report.

```bash
tsx --tsconfig tsconfig.json --test --test-concurrency=1 --test-force-exit --experimental-test-coverage "./tests/**/*.test.ts"
```

## Linting and formatting

Uses [Biome](https://biomejs.dev/) for style checks and formatting.

### `lint`

```bash
pnpm run lint
```

**Description**: Checks code against rules and reports issues  
**Command**: `biome check .`

### `lint:md`

```bash
pnpm run lint:md
```

**Description**: Lints Markdown with markdownlint-cli2  
**Command**: `markdownlint-cli2 "*.md" "documents/**/*.md"`

### `lint:fix`

```bash
pnpm run lint:fix
```

**Description**: Automatically fixes safe issues  
**Command**: `biome check --write .`

### `lint:fix:unsafe`

```bash
pnpm run lint:fix:unsafe
```

**Description**: Aggressive auto-fix (including potentially unsafe changes)  
**Command**: `biome check --write --unsafe .`  
**Warning**: May introduce unwanted changes

### `format`

```bash
pnpm run format
```

**Description**: Formats files according to project settings  
**Command**: `biome format --write .`

### `format:check`

```bash
pnpm run format:check
```

**Description**: Checks formatting without making changes  
**Command**: `biome format .`  
**Usage**: In CI/CD for verification without auto-fix
