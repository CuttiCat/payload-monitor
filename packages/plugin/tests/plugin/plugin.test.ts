import assert from "node:assert"
import { test } from "node:test"
import type { Config, PayloadComponent, PayloadRequest } from "payload"
import { getReadableDomains } from "#/plugin/access.ts"
import { endpointPath, viewKey, viewPath, widgetSlug } from "#/plugin/constants.ts"
import deMessages from "#/plugin/i18n/languages/de.json" with { type: "json" }
import enMessages from "#/plugin/i18n/languages/en.json" with { type: "json" }
import ruMessages from "#/plugin/i18n/languages/ru.json" with { type: "json" }
import { monitorPlugin } from "#/plugin/plugin.ts"
import type { PluginAccess } from "#/plugin/types/access.ts"
import { snapshotDomains } from "#/schemas/Snapshot.ts"

// Types

/** What one user gets from the monitor. The admin surfaces render when `domains` is not empty. */
type Outcome = {
  /** Endpoint status. */
  status: number
  /** Readable domains: the snapshot keys in a 200 response. */
  domains: string[]
  /** The widget is in the default dashboard layout. */
  pinned: boolean
}

// Constants

const closed: Outcome = { status: 403, domains: [], pinned: false }
const withoutHost = ["cpu", "disks", "eventLoop", "memory", "process"]

/** `access` set or not × domains open, partly closed, or all closed × admin or editor. */
const accessMatrix: {
  name: string
  access: PluginAccess | undefined
  admin: Outcome
  editor: Outcome
}[] = [
  { name: "unset", access: undefined, admin: open(), editor: open() },
  { name: "isAdmin for the whole monitor", access: isAdmin, admin: open(), editor: closed },
  { name: "false for the whole monitor", access: false, admin: closed, editor: closed },
  {
    name: "isAdmin on host and disks",
    access: { disks: isAdmin, host: isAdmin },
    admin: open(),
    editor: open(["cpu", "eventLoop", "memory", "process"]),
  },
  {
    name: "host off",
    access: { host: false },
    admin: open(withoutHost),
    editor: open(withoutHost),
  },
  {
    name: "isAdmin on every domain",
    access: Object.fromEntries(snapshotDomains.map(domain => [domain, isAdmin])),
    admin: open(),
    editor: closed,
  },
]

// Tests

test("monitorPlugin registers endpoint, view and nav link", async () => {
  const plugin = monitorPlugin({ disks: ["/tmp"] })
  const config = await plugin({
    secret: "test",
    collections: [],
  } as unknown as Config)
  const endpoint = config.endpoints?.find(
    item => item.path === endpointPath && item.method === "get"
  )

  assert.ok(endpoint)

  const view = config.admin?.components?.views?.[viewKey]

  if (view == null || typeof view === "function") assert.fail("expected a view config")

  assert.strictEqual(view.path, viewPath)
  assert.deepStrictEqual(view.Component, {
    path: "@cutticat/payload-monitor/components/server#View",
    serverProps: { access: undefined },
  })
  assert.deepStrictEqual(config.admin?.components?.afterNavLinks, [
    {
      path: "@cutticat/payload-monitor/components/server#NavLink",
      serverProps: { access: undefined },
    },
  ])
  assert.strictEqual(plugin.slug, "@cutticat/payload-monitor")
  assert.strictEqual(config.admin?.dependencies, undefined)
})

test("monitorPlugin registers translations for the host languages", async () => {
  const plugin = monitorPlugin()
  const config = await plugin({
    secret: "test",
    collections: [],
    i18n: { supportedLanguages: { en: {}, ru: {}, de: {} } },
  } as unknown as Config)
  const i18nTranslations = config.i18n?.translations as
    | Record<string, { cutticat?: { monitor?: { navLabel?: string } } } | undefined>
    | undefined

  assert.deepStrictEqual(Object.keys(i18nTranslations ?? {}).sort(), ["de", "en", "ru"])
  assert.strictEqual(i18nTranslations?.en?.cutticat?.monitor?.navLabel, enMessages.navLabel)
  assert.strictEqual(i18nTranslations?.ru?.cutticat?.monitor?.navLabel, ruMessages.navLabel)
  assert.strictEqual(i18nTranslations?.de?.cutticat?.monitor?.navLabel, deMessages.navLabel)
})

test("monitorPlugin registers the widget", async () => {
  const plugin = monitorPlugin()
  const config = await plugin({
    secret: "test",
    collections: [],
  } as unknown as Config)
  const widget =
    config.admin?.dashboard?.widgets?.find(item => item.slug === widgetSlug) ??
    assert.fail("expected the widget")

  assert.deepStrictEqual(widget.Component, {
    path: "@cutticat/payload-monitor/components/server#Widget",
    serverProps: { access: undefined },
  })
  assert.strictEqual(config.admin?.dashboard?.defaultLayout, undefined)
})

test("monitorPlugin keeps host cutticat.monitor translations", async () => {
  const plugin = monitorPlugin()
  const config = await plugin({
    secret: "test",
    collections: [],
    i18n: {
      supportedLanguages: { en: {}, ru: {} },
      translations: {
        en: {
          general: { dashboard: "Home" },
          cutticat: { monitor: { navLabel: "Metrics" } },
        },
      },
    },
  } as unknown as Config)

  const en = config.i18n?.translations?.en as {
    general?: { dashboard?: string }
    cutticat?: { monitor?: { navLabel?: string } }
  }
  const ru = config.i18n?.translations?.ru as { cutticat?: { monitor?: { navLabel?: string } } }

  assert.strictEqual(en?.cutticat?.monitor?.navLabel, "Metrics")
  assert.strictEqual(en?.general?.dashboard, "Home")
  assert.strictEqual(ru?.cutticat?.monitor?.navLabel, ruMessages.navLabel)
})

test("monitorPlugin skips the page when admin.page is false", async () => {
  const plugin = monitorPlugin({ admin: { page: false } })
  const config = await plugin({
    secret: "test",
    collections: [],
  } as unknown as Config)

  assert.strictEqual(config.admin?.components?.views?.[viewKey], undefined)
  assert.deepStrictEqual(config.admin?.components?.afterNavLinks ?? [], [])
  assert.ok(config.admin?.dashboard?.widgets?.some(item => item.slug === widgetSlug))
})

test("monitorPlugin skips the widget when admin.widget is false", async () => {
  const plugin = monitorPlugin({ admin: { widget: false } })
  const config = await plugin({
    secret: "test",
    collections: [],
  } as unknown as Config)

  assert.ok(config.admin?.components?.views?.[viewKey])
  assert.ok(!config.admin?.dashboard?.widgets?.some(item => item.slug === widgetSlug))
})

test("monitorPlugin pins the widget after collections when defaultLayout is true", async () => {
  const plugin = monitorPlugin({ admin: { widget: { defaultLayout: true } } })
  const config = await plugin({
    secret: "test",
    collections: [],
  } as unknown as Config)
  const layout = config.admin?.dashboard?.defaultLayout

  if (typeof layout !== "function") assert.fail("expected a defaultLayout function")

  const items = await layout({ req: adminRequest({ id: 1, collection: "users" }) })

  assert.deepStrictEqual(
    items.map(item => item.widgetSlug as string),
    ["collections", widgetSlug]
  )
})

test("monitorPlugin appends the widget to an existing defaultLayout array", async () => {
  const plugin = monitorPlugin({ admin: { widget: { defaultLayout: true } } })
  const config = await plugin({
    secret: "test",
    collections: [],
    admin: { dashboard: { defaultLayout: [{ widgetSlug: "custom", width: "full" }] } },
  } as unknown as Config)
  const layout = config.admin?.dashboard?.defaultLayout

  if (typeof layout !== "function") assert.fail("expected a defaultLayout function")

  const items = await layout({ req: adminRequest({ id: 1, collection: "users" }) })

  assert.deepStrictEqual(
    items.map(item => item.widgetSlug as string),
    ["custom", widgetSlug]
  )
})

test("monitorPlugin appends the widget to an existing defaultLayout function", async () => {
  const plugin = monitorPlugin({ admin: { widget: { defaultLayout: true } } })
  const config = await plugin({
    secret: "test",
    collections: [],
    admin: {
      dashboard: {
        defaultLayout: () => [{ widgetSlug: "custom", width: "full" as const }],
      },
    },
  } as unknown as Config)
  const layout = config.admin?.dashboard?.defaultLayout

  if (typeof layout !== "function") assert.fail("expected a defaultLayout function")

  const items = await layout({ req: adminRequest({ id: 1, collection: "users" }) })

  assert.deepStrictEqual(
    items.map(item => item.widgetSlug as string),
    ["custom", widgetSlug]
  )
})

test("monitorPlugin uses custom component specifiers", async () => {
  const plugin = monitorPlugin({
    components: {
      view: "/views/CustomView#CustomView",
      navLink: "/views/CustomNav#CustomNav",
      widget: "/views/CustomWidget#CustomWidget",
    },
  })
  const config = await plugin({
    secret: "test",
    collections: [],
  } as unknown as Config)

  const view = config.admin?.components?.views?.[viewKey]

  if (view == null || typeof view === "function") assert.fail("expected a view config")

  assert.deepStrictEqual(view.Component, {
    path: "/views/CustomView#CustomView",
    serverProps: { access: undefined },
  })
  assert.deepStrictEqual(config.admin?.components?.afterNavLinks, [
    { path: "/views/CustomNav#CustomNav", serverProps: { access: undefined } },
  ])

  const widget =
    config.admin?.dashboard?.widgets?.find(item => item.slug === widgetSlug) ??
    assert.fail("expected the widget")

  assert.deepStrictEqual(widget.Component, {
    path: "/views/CustomWidget#CustomWidget",
    serverProps: { access: undefined },
  })
})

for (const { name, access, ...expected } of accessMatrix) {
  for (const role of ["admin", "editor"] as const) {
    test(`monitorPlugin with access ${name}: ${role}`, async () => {
      const config = await accessConfig(access)
      const req = adminRequest({ id: 1, collection: "users", role })
      const readable = await getReadableDomains(access, req)
      const response = await endpoint(config)(req)
      const body = (await response.json()) as Record<string, unknown>
      const layout = await defaultLayout(config)({ req })
      const outcome: Outcome = {
        status: response.status,
        domains: response.status === 200 ? Object.keys(body).sort() : [],
        pinned: layout.some(item => (item.widgetSlug as string) === widgetSlug),
      }

      assert.deepStrictEqual(outcome, expected[role])
      assert.deepStrictEqual(readable, outcome.domains)
      if (response.status === 403) assert.deepStrictEqual(body, { message: "Forbidden" })
    })
  }
}

test("monitorPlugin passes access to the view, nav link, and widget", async () => {
  const config = await accessConfig(isAdmin)
  const view = config.admin?.components?.views?.[viewKey]
  const components = [
    view != null && typeof view === "object" ? view.Component : undefined,
    config.admin?.components?.afterNavLinks?.[0],
    config.admin?.dashboard?.widgets?.find(item => item.slug === widgetSlug)?.Component,
  ]

  for (const component of components) assert.strictEqual(serverProps(component).access, isAdmin)
})

test("monitorPlugin answers 401 and pins nothing without a user", async () => {
  const config = await accessConfig(undefined)
  const req = adminRequest(null)
  const response = await endpoint(config)(req)
  const layout = await defaultLayout(config)({ req })

  assert.strictEqual(response.status, 401)
  assert.deepStrictEqual(
    layout.map(item => item.widgetSlug as string),
    ["collections"]
  )
})

// Helpers

/**
 * @param domains - Readable domains. Defaults to every domain.
 * @returns A 200 outcome with the widget pinned.
 */
function open(domains: readonly string[] = snapshotDomains): Outcome {
  return { status: 200, domains: [...domains], pinned: true }
}

/**
 * @param user - Request user, or `null` for a logged-out request.
 * @returns A request whose `payload.config.admin.user` is `users`.
 */
function adminRequest(user: Record<string, unknown> | null): PayloadRequest {
  return { user, payload: { config: { admin: { user: "users" } } } } as unknown as PayloadRequest
}

/**
 * @param args - Access arguments.
 * @returns Whether the request user has the `admin` role.
 */
function isAdmin({ req }: { req: PayloadRequest }): boolean {
  return (req.user as { role?: string } | null)?.role === "admin"
}

/**
 * @param access - The plugin `access` option.
 * @returns A config with the monitor page and a pinned widget.
 */
async function accessConfig(access: PluginAccess | undefined): Promise<Config> {
  const plugin = monitorPlugin({
    disks: [process.cwd()],
    admin: { widget: { defaultLayout: true } },
    ...(access == null ? {} : { access }),
  })
  return plugin({ secret: "test", collections: [] } as unknown as Config)
}

/**
 * @param config - Config returned by the plugin.
 * @returns The monitor GET handler.
 */
function endpoint(config: Config): (req: PayloadRequest) => Promise<Response> {
  const found =
    config.endpoints?.find(item => item.path === endpointPath && item.method === "get") ??
    assert.fail("monitor endpoint is missing")
  return async req => found.handler(req)
}

/**
 * @param config - Config returned by the plugin.
 * @returns The dashboard `defaultLayout` function.
 */
function defaultLayout(config: Config) {
  const layout = config.admin?.dashboard?.defaultLayout
  if (typeof layout !== "function") assert.fail("expected a defaultLayout function")
  return layout
}

/**
 * @param component - A registered admin component.
 * @returns Its server props.
 */
function serverProps(component: PayloadComponent | undefined): Record<string, unknown> {
  if (component == null || typeof component !== "object" || component.serverProps == null)
    assert.fail("expected a component with server props")
  return component.serverProps as Record<string, unknown>
}
