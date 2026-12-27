import type { Plugin } from "payload"
import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { getReadableDomains, type PluginAccess } from "./access/index.ts"
import { monitorTranslations } from "./i18n/translations.ts"
import { endpointPath, slug, viewKey, viewPath, widgetSlug } from "./constants.ts"
import { createHandler } from "./handler.ts"

const serverComponent = `${slug}/components/server`

/** Options for {@link monitorPlugin}. */
export type PluginOptions = FullyUndefinable<{
  /** Filesystem paths to measure with `statfs`. Defaults to `[process.cwd()]`. */
  disks: string[]

  /**
   * Who sees the monitor: one gate for every domain, or a map per domain. Defaults to every
   * domain for every admin user (the `admin.user` collection). A user with no readable domain does not see the page, the
   * nav link, or the widget, and the endpoint answers 403.
   */
  access: PluginAccess

  /** Whether to register the admin page and dashboard widget. */
  admin: FullyUndefinable<{
    /** Sidebar view and nav link. Defaults to `true`. */
    page: boolean
    /**
     * Dashboard widget. Defaults to `true` (listed under Add widget).
     * `{ defaultLayout: true }` also pins it on the home dashboard of users who may read it.
     */
    widget: boolean | FullyUndefinable<{ defaultLayout: boolean }>
  }>

  /** Import-map specifiers that replace the built-in admin components. */
  components: FullyUndefinable<{
    /** Import-map specifier for the nav link component. */
    navLink: string
    /** Import-map specifier for the view component. */
    view: string
    /** Import-map specifier for the widget component. */
    widget: string
  }>
}>

/**
 * Payload plugin that adds a live metrics page to the admin panel.
 *
 * Registers `GET /api/cutticat/monitor` (auth required), a view at
 * `/admin/cutticat/monitor`, a nav link, and a dashboard widget. `access` gates all four per
 * request: the admin components receive it as the `access` server prop.
 *
 * @param options - Disk paths, access, admin surfaces, and component specifiers.
 * @returns A Payload plugin function.
 */
export function monitorPlugin({
  access,
  admin: { page = true, widget = true } = {},
  components: {
    navLink: navLinkComponent = `${serverComponent}#NavLink`,
    view: viewComponent = `${serverComponent}#View`,
    widget: widgetComponent = `${serverComponent}#Widget`,
  } = {},
  disks = [process.cwd()],
}: DeepReadonly<PluginOptions> = {}): Plugin {
  const serverProps = { access }
  const plugin: Plugin = async config => {
    // I18n

    await monitorTranslations.apply(config)

    // Endpoints

    config.endpoints = [
      ...(config.endpoints ?? []),
      {
        path: endpointPath,
        method: "get",
        handler: createHandler({ access, disks }),
      },
    ]

    // Admin panel

    config.admin ??= {}

    // Views

    if (page) {
      config.admin.components ??= {}
      config.admin.components.views = {
        ...config.admin.components.views,
        [viewKey]: {
          Component: { path: viewComponent, serverProps },
          // Payload builds a custom view's tab title from this static meta, without the admin
          // language
          meta: { title: "Monitor" },
          path: viewPath,
        },
      }

      config.admin.components.afterNavLinks = [
        ...(config.admin.components.afterNavLinks ?? []),
        { path: navLinkComponent, serverProps },
      ]
    }

    // Widgets

    if (widget !== false) {
      config.admin.dashboard = {
        ...config.admin.dashboard,

        widgets: [
          ...(config.admin.dashboard?.widgets ?? []),

          {
            slug: widgetSlug,
            Component: { path: widgetComponent, serverProps },
            minWidth: "medium",
            maxWidth: "full",
            label: monitorTranslations.lazy("navLabel"),
          },
        ],
      }

      if (typeof widget === "object" && widget.defaultLayout === true) {
        const extra = { widgetSlug, width: "full" as const }
        const existing = config.admin.dashboard.defaultLayout

        config.admin.dashboard.defaultLayout = async args => {
          const layout =
            typeof existing === "function"
              ? await existing(args)
              : (existing ?? [{ widgetSlug: "collections", width: "full" }])
          const readable = await getReadableDomains(access, args.req)

          return readable.length === 0 ? layout : [...layout, extra]
        }
      }
    }

    return config
  }

  plugin.slug = slug

  return plugin
}
