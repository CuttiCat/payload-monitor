"use client"

import { useMemo } from "react"
import type { TFunction } from "@payloadcms/translations"
import { useTranslation as usePayloadTranslation } from "@payloadcms/ui"
import { toTranslationKey } from "@/plugin/i18n/functions.js"
import type { NamespaceTranslationKeys } from "@/plugin/i18n/types.js"

/**
 * Payload `useTranslation` with `t()` scoped to `cutticat.monitor` leaves.
 *
 * @returns The same context as Payload's hook. `t` accepts
 * {@link NamespaceTranslationKeys}.
 */
export function useTranslation() {
  const payloadTranslation = usePayloadTranslation()
  const monitorTranslation = useMemo(() => {
    const t: TFunction<NamespaceTranslationKeys> = (key, options) =>
      payloadTranslation.t(toTranslationKey(key), options)

    return { ...payloadTranslation, t }
  }, [payloadTranslation])

  return monitorTranslation
}
