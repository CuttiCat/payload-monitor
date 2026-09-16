import type { AcceptedLanguages, NestedKeysStripped } from "@payloadcms/translations"
import type { NestedRecord } from "@cutticat/types"

/**
 * Nested namespace path under Payload `i18n.translations` (`cutticat.monitor`).
 *
 * Payload's docs call each top-level key a namespace (`general`, `fields`,
 * `custom`). This plugin nests two: `cutticat`, then `monitor`.
 */
export type Namespace = ["cutticat", "monitor"]

/**
 * Strings at {@link Namespace} (`cutticat.monitor.*`) for one locale.
 *
 * Same role as Payload `DefaultTranslationsObject`, scoped to this namespace.
 * Copy/copied/loading come from Payload `general:*`, not from here.
 */
export type NamespaceTranslationsObject = {
  /** Sidebar link, view heading, and dashboard widget title. */
  navLabel: string
  /** Toolbar pill while the page is polling. */
  live: string
  /** Toolbar pill while polling is paused. */
  paused: string
  /** Toolbar button that fetches one snapshot immediately. */
  refresh: string
  /** CPU card and widget column title. Uses a local abbreviation where that is the usual form. */
  cpu: string
  /** Host RAM card and widget column title. */
  memory: string
  /** Event-loop lag card and widget column title. */
  eventLoop: string
  /** Host identity card title (hostname, versions, uptime). */
  system: string
  /** This Node process card and widget column title. */
  process: string
  /** Configured disk paths card title. */
  disks: string
  /** CPU core count; Payload `t()` interpolates `{{count}}`. */
  cores: string
  /** Label before 1 / 5 / 15-minute load averages. */
  load: string
  /** V8 heap occupancy on the process card and widget. */
  heap: string
  /** Host uptime on the system card and widget. */
  uptime: string
  /** Machine hostname on the dashboard widget. */
  hostname: string
  /** Suffix for peak event-loop lag in the current poll window. */
  max: string
  /** Snapshot request failed (page and widget). */
  requestFailed: string
}

/**
 * Keys of {@link NamespaceTranslationsObject}, e.g. `navLabel`.
 *
 * Same role as Payload `DefaultTranslationKeys` for this namespace only.
 */
export type NamespaceTranslationKeys = NestedKeysStripped<NamespaceTranslationsObject>

/**
 * One locale's tree for this plugin (`cutticat.monitor.*`).
 *
 * Intersect with Payload `DefaultTranslationsObject` (or `typeof enTranslations`)
 * when typing a host `t()` / `useTranslation`, same as
 * [Custom Translations](https://payloadcms.com/docs/configuration/i18n).
 */
export type TranslationsObject = NestedRecord<Namespace, NamespaceTranslationsObject>

/**
 * Keys for Payload `t()`, e.g. `cutticat:monitor:navLabel`.
 *
 * Same shape as Payload `DefaultTranslationKeys` /
 * `NestedKeysStripped<DefaultTranslationsObject>`.
 */
export type TranslationKeys = NestedKeysStripped<TranslationsObject>

/**
 * Built-in copy keyed by Payload `acceptedLanguages`.
 *
 * Same role as Payload `GenericLanguages`, with every language filled in.
 * This is the `i18n.translations` table the plugin merges into the host config.
 */
export type Languages = Record<AcceptedLanguages, TranslationsObject>
