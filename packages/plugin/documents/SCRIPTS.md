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
**Command**: `tsc -p ./tsconfig.build.json && tsdown --concurrency 1`  
**Output**: Unbundled ESM in `dist/plugin/`, `dist/schemas/`, `dist/utils/`, `dist/collectors/`,
`dist/hooks/`, `dist/components/client/`, and `dist/components/server/`. tsdown clears the output
before each build, so there is no separate `clean` script.  
**Types**: `isolatedDeclarations` is off in `tsconfig.build.json`: the snapshot schemas are zod
schemas whose inferred types would have to be written out by hand. tsdown emits `.d.ts` through
the TypeScript 7.0 `tsgo` generator and warns that the generator is deprecated; the warning goes
away with TypeScript 7.1.

### `prepack`

```bash
pnpm pack
```

**Description**: npm/pnpm lifecycle hook. Copies the git-root `LICENSE.txt` into this package so the
tarball includes it (`files` is only `dist/**`; npm still packs `LICENSE.txt` next to
`package.json`).

**Command**: `cp ../../LICENSE.txt LICENSE.txt && md-url-map pack`

Relative README links become GitFlic blob URLs. Inline images become raw file
URLs, so npm can show them. `md-url-map pack` keeps the original next to it as
`.README.md.orig`, and `postpack` (`md-url-map restore`) moves it back, so
uncommitted README edits survive packing. `pnpm pack --dry-run` runs `prepack`
but not `postpack`: run `pnpm exec md-url-map restore` afterwards (the next
`pack` refuses until you do).

### `typecheck`

```bash
pnpm run typecheck
```

**Description**: Type-checks `lib/` and `tests/`  
**Command**: `tsc`  
`tsconfig.json` leaves out the generated `tests/fixtures/payload/types.ts`: its `GeneratedTypes`
augmentation would narrow Payload types (widget slugs, collections) for `lib/` too, and the
library must compile against the generic ones.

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

Tests run on Node.js directly: native type stripping executes `.ts` files without a loader. Tests
import the code under test through the `#/*` subpath import (`#/plugin/plugin.ts`), which
`package.json` maps to `./lib/*`; `lib/` imports itself the same way. No test imports a `.tsx`
component: type stripping does not handle JSX, and the components have no tests.

### `test`

```bash
pnpm run test
```

**Description**: Type-checks `lib/` and `tests/` (`tsc`), then runs the tests.

```bash
tsc && node --test --test-concurrency=1 --test-force-exit "./tests/**/*.test.ts"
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
node --test --test-concurrency=1 --watch "./tests/**/*.test.ts"
```

### `test:coverage`

```bash
pnpm run test:coverage
```

**Description**: Runs tests with a coverage report.

```bash
node --test --test-concurrency=1 --test-force-exit --experimental-test-coverage "./tests/**/*.test.ts"
```
