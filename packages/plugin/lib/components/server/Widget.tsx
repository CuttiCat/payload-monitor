import type { WidgetServerProps } from "payload"
import { formatAdminURL } from "payload/shared"
import type { FC, ReactElement } from "react"
import type { FullyUndefinable } from "@cutticat/types"
import { WidgetClient } from "#/components/client/WidgetClient/index.tsx"
import { getReadableDomains } from "#/plugin/access.ts"
import { endpointPath } from "#/plugin/constants.ts"
import type { PluginAccess } from "#/plugin/types/access.ts"

/** Props of {@link Widget}: Payload widget props and the plugin `access` option. */
export type WidgetProps = WidgetServerProps & FullyUndefinable<{ access: PluginAccess }>

/**
 * Dashboard widget for live host metrics. Renders nothing for a user with no readable domain.
 */
export const Widget: FC<WidgetProps> = async ({ access, req }): Promise<ReactElement | null> => {
  if ((await getReadableDomains(access, req)).length === 0) return null

  const apiPath = formatAdminURL({
    apiRoute: req.payload.config.routes.api,
    path: endpointPath,
    relative: true,
    serverURL: req.payload.config.serverURL,
  })

  return <WidgetClient apiPath={apiPath} />
}
