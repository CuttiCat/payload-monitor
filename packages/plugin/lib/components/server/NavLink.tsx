import type { FC } from "react"
import { Link } from "@payloadcms/ui"
import type { ServerProps } from "payload"
import { formatAdminURL } from "payload/shared"
import { viewKey, viewPath } from "@/plugin/constants.js"
import { monitorTranslations } from "@/plugin/i18n/translations.js"

const baseClass = "nav"

/**
 * Sidebar link to the monitor view. Markup matches Payload collection links
 * (`DefaultNavClient`): indicator and a non-link row on the current page.
 */
export const NavLink: FC<ServerProps> = ({ i18n, payload, viewType }) => {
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
