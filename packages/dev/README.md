# @cutticat/payload-monitor-dev

Private Payload 3 + Next.js playground for [`@cutticat/payload-monitor`](../plugin). Not published.

## Run

From the git root:

```bash
pnpm install
pnpm run build
```

Then:

```bash
cd packages/dev
pnpm dev
```

Open [http://localhost:3000/admin](http://localhost:3000/admin). Sign in with `dev@local.test` /
`devdevdev` (admin), then open **Monitor**. `editor@local.test` / `devdevdev` is an editor: the
playground closes the monitor with `access: isAdmin`, so the editor has no link, no widget, a 404
on the page, and 403 from the endpoint. The playground loads every Payload admin language; switch
locale in account settings to check plugin copy.

The app loads the plugin from an injected copy of `packages/plugin`, which pnpm refreshes after
`pnpm run build`. Rebuild the plugin after you change `lib/`, then restart Next if it is running.

## Documentation

- [Structure](./documents/STRUCTURE.md)
- [Scripts](./documents/SCRIPTS.md)
- [Workspace contributing](../../documents/CONTRIBUTING.md)
- [Style guide](../../documents/STYLE_GUIDE.md)
