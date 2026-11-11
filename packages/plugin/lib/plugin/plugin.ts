import type { Plugin } from "payload"
import type { DeepReadonly } from "@cutticat/types"
import { monitorTranslations } from "./i18n/translations.js"
import type { PluginOptions } from "./types/options.js"
import { endpointPath, slug, viewKey, viewPath, widgetSlug } from "./constants.js"
import { createHandler } from "./handler.js"

const serverComponent = `${slug}/components/server`

/**
 * Payload plugin that adds a live metrics page to the admin panel.
 *
 * Registers `GET /api/cutticat/monitor` (auth required), a view at
 * `/admin/cutticat/monitor`, a nav link, and a dashboard widget.
 *
 * @param options - Disk paths, access, admin surfaces, and component specifiers.
 * @returns A Payload plugin function.
 */
export function monitorPlugin({
  access = {},
  admin: { page = true, widget = true } = {},
  components: {
    navLink: navLinkComponent = `${serverComponent}#NavLink`,
    view: viewComponent = `${serverComponent}#View`,
    widget: widgetComponent = `${serverComponent}#Widget`,
  } = {},
  disks = [process.cwd()],
}: DeepReadonly<PluginOptions> = {}): Plugin {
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
          Component: viewComponent,
          path: viewPath,
        },
      }

      config.admin.components.afterNavLinks = [
        ...(config.admin.components.afterNavLinks ?? []),
        navLinkComponent,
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
            Component: widgetComponent,
            minWidth: "medium",
            maxWidth: "full",
            label: monitorTranslations.lazy("navLabel"),
          },
        ],
      }

      if (typeof widget === "object" && widget.defaultLayout === true) {
        const extra = { widgetSlug, width: "full" as const }
        const existing = config.admin.dashboard.defaultLayout

        if (typeof existing === "function") {
          config.admin.dashboard.defaultLayout = async args => {
            const layout = await existing(args)
            return [...layout, extra]
          }
        } else {
          config.admin.dashboard.defaultLayout = [
            ...(existing ?? [{ widgetSlug: "collections", width: "full" }]),
            extra,
          ]
        }
      }
    }

    return config
  }

  plugin.slug = slug

  return plugin
}
