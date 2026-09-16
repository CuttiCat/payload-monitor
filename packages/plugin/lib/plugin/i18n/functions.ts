import { namespace } from "./constants.js"
import type { NamespaceTranslationKeys, TranslationKeys } from "./types.js"

/**
 * Builds the Payload `t()` key for a {@link NamespaceTranslationKeys} leaf.
 *
 * The generic is inferred from `t`'s parameter so the same helper works for
 * both the full admin `t` and the client subset.
 *
 * @param key - Leaf key under {@link namespace}.
 * @returns Colon-joined path, e.g. `cutticat:monitor:navLabel`.
 * @example
 * t(toTranslationKey("navLabel"))
 */
export function toTranslationKey<K extends string = TranslationKeys>(
  key: NamespaceTranslationKeys
): K {
  return [...namespace, key].join(":") as K
}
