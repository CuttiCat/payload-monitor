import type { FullyUndefinable } from "@cutticat/types"
import type { MetricAccessMap } from "./access.js"

/** Options for {@link monitorPlugin}. */
export type PluginOptions = FullyUndefinable<{
  /** Filesystem paths to measure with `statfs`. Defaults to `[process.cwd()]`. */
  disks: string[]

  /** Per-domain access. Missing keys are visible to every logged-in user. */
  access: MetricAccessMap

  /** Whether to register the admin page and dashboard widget. */
  admin: FullyUndefinable<{
    /** Sidebar view and nav link. Defaults to `true`. */
    page: boolean
    /**
     * Dashboard widget. Defaults to `true` (listed under Add widget).
     * `{ defaultLayout: true }` also pins it on the home dashboard.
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
