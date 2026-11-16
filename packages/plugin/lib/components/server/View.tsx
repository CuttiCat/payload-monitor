import { DefaultTemplate } from "@payloadcms/next/templates"
import { Gutter, SetStepNav } from "@payloadcms/ui"
import { notFound, redirect } from "next/navigation.js"
import type { AdminViewServerProps } from "payload"
import { formatAdminURL } from "payload/shared"
import type { FC, ReactElement } from "react"
import type { FullyUndefinable } from "@cutticat/types"
import { ViewClient } from "#/components/client/ViewClient/index.tsx"
import { getReadableDomains } from "#/plugin/access.ts"
import { endpointPath, viewKey, viewPath } from "#/plugin/constants.ts"
import { monitorTranslations } from "#/plugin/i18n/translations.ts"
import type { PluginAccess } from "#/plugin/types/access.ts"

/** Props of {@link View}: Payload view props and the plugin `access` option. */
export type ViewProps = AdminViewServerProps & FullyUndefinable<{ access: PluginAccess }>

/**
 * Admin view for live host metrics. Wraps {@link DefaultTemplate} so the
 * sidebar stays visible. Custom admin views skip Payload's root auth
 * redirect, so this view sends unauthenticated requests to login itself. A logged-in user with
 * no readable domain gets the admin 404, as Payload does for a collection the user cannot read.
 */
export const View: FC<ViewProps> = async ({
  access,
  initPageResult,
  params,
  searchParams,
}): Promise<ReactElement> => {
  const { locale, permissions, req, visibleEntities } = initPageResult

  if (!permissions.canAccessAdmin) {
    const adminRoute = req.payload.config.routes.admin
    const dest = formatAdminURL({
      adminRoute,
      path:
        req.user == null
          ? req.payload.config.admin.routes.login
          : req.payload.config.admin.routes.unauthorized,
      relative: true,
    })
    const current = formatAdminURL({
      adminRoute,
      path: viewPath,
      relative: true,
    })

    redirect(`${dest}?redirect=${encodeURIComponent(current)}`)
  }

  if ((await getReadableDomains(access, req)).length === 0) notFound()

  const apiPath = formatAdminURL({
    apiRoute: req.payload.config.routes.api,
    path: endpointPath,
    relative: true,
    serverURL: req.payload.config.serverURL,
  })
  const label = monitorTranslations.t(req.i18n, "navLabel")

  return (
    <DefaultTemplate
      i18n={req.i18n}
      payload={req.payload}
      permissions={permissions}
      req={req}
      viewType={viewKey}
      visibleEntities={visibleEntities}
      {...(locale == null ? {} : { locale })}
      {...(params == null ? {} : { params })}
      {...(searchParams == null ? {} : { searchParams })}
      {...(req.user == null ? {} : { user: req.user })}
    >
      <SetStepNav nav={[{ label }]} />
      <Gutter>
        <h1>{label}</h1>
        <ViewClient apiPath={apiPath} />
      </Gutter>
    </DefaultTemplate>
  )
}
