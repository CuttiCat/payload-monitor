# Plugin scripts

> Scripts on [`packages/plugin/package.json`](../package.json). Run them from `packages/plugin`
> after `pnpm install` at the git root.

## Contents

- [Overview](#overview)
- [Build](#build)
- [Testing](#testing)

## Overview

Workspace-wide lint and format live at the [git root](../../../documents/SCRIPTS.md). Root
`pnpm run build` / `test` / `typecheck` delegate here via `pnpm -r --if-present`.

## Build

### `build`

```bash
pnpm run build
```

**Description**: Type-checks TypeScript and builds the library via tsdown  
**Command**: `tsc --noEmit -p ./tsconfig.build.json && tsdown`  
**Output**: Unbundled ESM in `dist/plugin/`, `dist/schemas/`, `dist/utils/`, `dist/collectors/`,
`dist/hooks/`, `dist/components/client/`, and `dist/components/server/`

### `clean`

```bash
pnpm run clean
```

**Description**: Removes `dist/`, `.tsbuild/`, and the packed `LICENSE.txt`  
**Command**: `rimraf ./dist ./.tsbuild ./LICENSE.txt`

### `prepack`

```bash
pnpm pack
```

**Description**: npm/pnpm lifecycle hook. Copies the git-root `LICENSE.txt` into this package so the
tarball includes it (`files` is only `dist/**`; npm still packs `LICENSE.txt` next to
`package.json`).

**Command**: `cp ../../LICENSE.txt LICENSE.txt && md-url-map pack`

`postpack` restores `README.md` (`git checkout -- README.md`). Relative README
links become GitFlic blob URLs. Inline images become raw file URLs, so npm can
show them.

### `typecheck`

```bash
pnpm run typecheck
```

**Description**: Type-checks `lib/` and `tests/` as two TypeScript programs  
**Command**: `tsc -b` (project references in `tsconfig.json`; declarations go to `.tsbuild/`)

### `generate:fixture-payload-types`

```bash
pnpm run generate:fixture-payload-types
```

**Description**: Regenerates `tests/fixtures/payload/types.ts` from the fixture Payload config

```bash
cd tests/fixtures/payload && PAYLOAD_CONFIG_PATH=config.ts payload generate:types
```

Commit the result with config changes.

## Testing

### `test`

```bash
pnpm run test
```

**Description**: Runs tests.

```bash
tsx --tsconfig tsconfig.test.json --test --test-concurrency=1 --test-force-exit "./tests/**/*.test.ts"
```

`--test-force-exit` is required because the Payload fixture keeps SQLite handles open after the last
assertion.

The fixture under `tests/fixtures/payload/` boots Payload through the Local API only. It does not
serve `/admin`.

### `test:watch`

```bash
pnpm run test:watch
```

**Description**: Runs tests in watch mode.

```bash
tsx --tsconfig tsconfig.test.json --test --test-concurrency=1 --watch "./tests/**/*.test.ts"
```

### `test:coverage`

```bash
pnpm run test:coverage
```

**Description**: Runs tests with a coverage report.

```bash
tsx --tsconfig tsconfig.test.json --test --test-concurrency=1 --test-force-exit --experimental-test-coverage "./tests/**/*.test.ts"
```
