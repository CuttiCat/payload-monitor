import type { FC, ReactElement } from "react"
import { Link } from "@payloadcms/ui"
import { headers } from "next/headers.js"
import { createLocalReq, type PayloadRequest, type ServerProps } from "payload"
import { formatAdminURL } from "payload/shared"
import type { FullyUndefinable } from "@cutticat/types"
import { getReadableDomains } from "#/plugin/access.ts"
import { viewKey, viewPath } from "#/plugin/constants.ts"
import { monitorTranslations } from "#/plugin/i18n/translations.ts"
import type { PluginAccess } from "#/plugin/types/access.ts"

const baseClass = "nav"

/** Props of {@link NavLink}: Payload nav props and the plugin `access` option. */
export type NavLinkProps = ServerProps & FullyUndefinable<{ access: PluginAccess }>

/**
 * Sidebar link to the monitor view. Markup matches Payload collection links
 * (`DefaultNavClient`): indicator and a non-link row on the current page.
 *
 * Renders nothing for a user with no readable domain. Payload does not pass `req` to nav
 * components, so the link builds one with `createLocalReq` from the request headers, host,
 * locale, admin i18n, and `user`, like Payload's `initReq` does for admin pages.
 */
export const NavLink: FC<NavLinkProps> = async ({
  access,
  i18n,
  locale,
  payload,
  user,
  viewType,
}): Promise<ReactElement | null> => {
  // Payload's `initReq` also puts the admin (client) i18n on `req`
  const reqI18n = i18n as unknown as PayloadRequest["i18n"]
  const requestHeaders = await headers()
  const req = await createLocalReq(
    {
      req: {
        headers: requestHeaders,
        host: requestHeaders.get("host") ?? "",
        i18n: reqI18n,
      },
      ...(locale == null ? {} : { locale: locale.code }),
      ...(user == null ? {} : { user }),
    },
    payload
  )

  if ((await getReadableDomains(access, req)).length === 0) return null

  const href = formatAdminURL({
    adminRoute: payload.config.routes.admin,
    path: viewPath,
  })
  const label = monitorTranslations.t(i18n, "navLabel")
  const isCurrent = viewType === viewKey
  const inner = (
    <>
      {isCurrent && <div className={`${baseClass}__link-indicator`} />}
      <span className={`${baseClass}__link-label`}>{label}</span>
    </>
  )

  return isCurrent ? (
    <div className={`${baseClass}__link`}>{inner}</div>
  ) : (
    <Link className={`${baseClass}__link`} href={href} prefetch={false}>
      {inner}
    </Link>
  )
}
