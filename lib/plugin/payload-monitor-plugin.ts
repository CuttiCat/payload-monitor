import type { Config, Plugin } from "payload"
import type { PayloadMonitorPluginOptions } from "../types.js"
import { monitorEndpointPath, monitorViewKey, monitorViewPath } from "./constants.js"
import { createMonitorHandler } from "./handler.js"

const pluginSlug = "@cutticat/payload-monitor"
const rscComponent = `${pluginSlug}/rsc`

function mergeNavTranslations(config: Config): void {
  const previous = config.i18n?.translations
  config.i18n = {
    ...config.i18n,
    translations: {
      ...previous,
      en: {
        ...(previous?.en as object | undefined),
        cutticatMonitor: { navLabel: "Monitor" },
      },
      ru: {
        ...(previous?.ru as object | undefined),
        cutticatMonitor: { navLabel: "Монитор" },
      },
    },
  }
}

/**
 * Payload plugin that adds a live metrics page to the admin panel.
 *
 * Registers `GET /api/cutticat-monitor` (auth required), a view at
 * `/admin/monitor`, and a nav link. Disk paths default to `process.cwd()`.
 *
 * @param options - Optional list of paths to measure with `statfs`.
 * @returns A Payload plugin function.
 */
export function payloadMonitorPlugin(options: PayloadMonitorPluginOptions = {}): Plugin {
  const plugin: Plugin = config => {
    mergeNavTranslations(config)
    config.endpoints = [
      ...(config.endpoints ?? []),
      {
        path: monitorEndpointPath,
        method: "get",
        handler: createMonitorHandler(options),
      },
    ]
    config.admin ??= {}
    config.admin.components ??= {}
    config.admin.dependencies = {
      ...config.admin.dependencies,
      cutticatMonitorView: {
        path: `${rscComponent}#MonitorView`,
        type: "component",
      },
      cutticatMonitorNavLink: {
        path: `${rscComponent}#MonitorNavLink`,
        type: "component",
      },
    }
    config.admin.components.views = {
      ...config.admin.components.views,
      [monitorViewKey]: {
        Component: `${rscComponent}#MonitorView`,
        path: monitorViewPath,
      },
    }
    config.admin.components.afterNavLinks = [
      ...(config.admin.components.afterNavLinks ?? []),
      `${rscComponent}#MonitorNavLink`,
    ]
    return config
  }
  plugin.slug = pluginSlug
  return plugin
}
