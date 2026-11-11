import assert from "node:assert"
import { test } from "node:test"
import type { Config } from "payload"
import { endpointPath, viewKey, viewPath, widgetSlug } from "@/plugin/constants.js"
import deMessages from "@/plugin/i18n/languages/de.json" with { type: "json" }
import enMessages from "@/plugin/i18n/languages/en.json" with { type: "json" }
import ruMessages from "@/plugin/i18n/languages/ru.json" with { type: "json" }
import { monitorPlugin } from "@/plugin/plugin.js"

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
  assert.strictEqual(view.Component, "@cutticat/payload-monitor/components/server#View")
  assert.deepStrictEqual(config.admin?.components?.afterNavLinks, [
    "@cutticat/payload-monitor/components/server#NavLink",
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

  assert.strictEqual(widget.Component, "@cutticat/payload-monitor/components/server#Widget")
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

test("monitorPlugin pins the widget when defaultLayout is true", async () => {
  const plugin = monitorPlugin({ admin: { widget: { defaultLayout: true } } })
  const config = await plugin({
    secret: "test",
    collections: [],
  } as unknown as Config)
  const layout = config.admin?.dashboard?.defaultLayout

  if (!Array.isArray(layout)) assert.fail("expected a defaultLayout array")

  const slugs = layout.map(item => item.widgetSlug as string)

  assert.ok(slugs.includes(widgetSlug))
  assert.ok(slugs.includes("collections"))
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

  const items = await layout({} as never)
  const slugs = items.map(item => item.widgetSlug as string)

  assert.ok(slugs.includes("custom"))
  assert.ok(slugs.includes(widgetSlug))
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

  assert.strictEqual(view.Component, "/views/CustomView#CustomView")
  assert.deepStrictEqual(config.admin?.components?.afterNavLinks, ["/views/CustomNav#CustomNav"])

  const widget =
    config.admin?.dashboard?.widgets?.find(item => item.slug === widgetSlug) ??
    assert.fail("expected the widget")

  assert.strictEqual(widget.Component, "/views/CustomWidget#CustomWidget")
})
