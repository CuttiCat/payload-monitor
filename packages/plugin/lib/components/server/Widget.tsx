import type { WidgetServerProps } from "payload"
import { formatAdminURL } from "payload/shared"
import type { FC, ReactElement } from "react"
import { WidgetClient } from "@/components/client/WidgetClient/index.js"
import { endpointPath } from "@/plugin/constants.js"

/**
 * Dashboard widget for live host metrics.
 */
export const Widget: FC<WidgetServerProps> = ({ req }): ReactElement => {
  const apiPath = formatAdminURL({
    apiRoute: req.payload.config.routes.api,
    path: endpointPath,
    relative: true,
    serverURL: req.payload.config.serverURL,
  })

  return <WidgetClient apiPath={apiPath} />
}
