import { DefaultTemplate } from "@payloadcms/next/templates"
import { Gutter } from "@payloadcms/ui"
import type { AdminViewServerProps } from "payload"
import { monitorEndpointPath } from "../plugin/constants.js"
import { MonitorDashboard } from "./MonitorDashboard.js"

/**
 * Admin view for live host metrics. Wraps {@link DefaultTemplate} so the
 * sidebar stays visible.
 */
export function MonitorView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { locale, permissions, req, visibleEntities } = initPageResult
  const apiPath = `${req.payload.config.routes.api}${monitorEndpointPath}`

  return (
    <DefaultTemplate
      i18n={req.i18n}
      payload={req.payload}
      permissions={permissions}
      req={req}
      visibleEntities={visibleEntities}
      {...(locale === undefined ? {} : { locale })}
      {...(params === undefined ? {} : { params })}
      {...(searchParams === undefined ? {} : { searchParams })}
      {...(req.user == null ? {} : { user: req.user })}
    >
      <Gutter>
        <h1 style={{ marginBottom: "1rem" }}>Monitor</h1>
        <MonitorDashboard apiPath={apiPath} />
      </Gutter>
    </DefaultTemplate>
  )
}
