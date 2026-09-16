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
`devdevdev`, then open **Monitor**. The playground loads every Payload admin language; switch
locale in account settings to check plugin copy.

The app loads the plugin from `packages/plugin/dist` (`workspace:*`). Rebuild the plugin after you
change `lib/` if Next is already running.

## Documentation

- [Structure](./documents/STRUCTURE.md)
- [Scripts](./documents/SCRIPTS.md)
- [Workspace contributing](../../documents/CONTRIBUTING.md)
- [Style guide](../../documents/STYLE_GUIDE.md)
