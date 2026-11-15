import type { FullyUndefinable } from "@cutticat/types"
import type { PluginAccess } from "./access.js"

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
