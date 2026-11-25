import { createTranslations } from "@cutticat/payload-i18n"

/**
 * Admin translations under `cutticat.monitor`, one JSON file per language in `languages/`.
 *
 * Host `i18n.translations` override any string. What a language lacks comes from the host fallback
 * language.
 */
export const monitorTranslations = createTranslations<typeof import("./languages/en.json")>({
  namespace: "cutticat:monitor",
  languages: [
    "ar",
    "az",
    "bg",
    "bn-BD",
    "bn-IN",
    "ca",
    "cs",
    "da",
    "de",
    "en",
    "es",
    "et",
    "fa",
    "fr",
    "he",
    "hr",
    "hu",
    "hy",
    "id",
    "is",
    "it",
    "ja",
    "ko",
    "lt",
    "lv",
    "my",
    "nb",
    "nl",
    "pl",
    "pt",
    "ro",
    "rs-latin",
    "rs",
    "ru",
    "sk",
    "sl",
    "sv",
    "ta",
    "th",
    "tr",
    "uk",
    "vi",
    "zh-TW",
    "zh",
  ],
  load: language => import(`./languages/${language}.json`, { with: { type: "json" } }),
} as const)
