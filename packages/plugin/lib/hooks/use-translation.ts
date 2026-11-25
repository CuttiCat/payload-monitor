"use client"

import { useTranslation as usePackageTranslation } from "@cutticat/payload-i18n/client"
import { monitorTranslations } from "#/plugin/i18n/translations.ts"

/**
 * Payload `useTranslation` with `t` scoped to `cutticat.monitor`.
 *
 * `t` takes the monitor's translation keys (`t("cpu")`) and picks count variants by the CLDR plural
 * rules of the admin language: `t("cores", { count: 21 })`.
 *
 * @returns The same context as Payload's hook, with a scoped `t`.
 */
export function useTranslation() {
  return usePackageTranslation(monitorTranslations)
}
