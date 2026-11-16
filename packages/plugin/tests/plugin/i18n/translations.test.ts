import { test } from "node:test"
import { assertCompleteTranslations } from "@cutticat/payload-i18n"
import { monitorTranslations } from "#/plugin/i18n/translations.ts"

test("translations are complete for every Payload language", async () => {
  await assertCompleteTranslations(monitorTranslations)
})
