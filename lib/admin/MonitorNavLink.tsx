import { Link } from "@payloadcms/ui"
import type { ServerProps } from "payload"
import type { FC } from "react"
import { monitorViewPath } from "../plugin/constants.js"

/**
 * Sidebar link to the monitor view.
 */
export const MonitorNavLink: FC<ServerProps> = ({ i18n, payload }) => {
  const adminRoute = payload.config.routes.admin
  const language = i18n.language
  const label = language === "ru" ? "Монитор" : "Monitor"

  return (
    <Link className="nav__link" href={`${adminRoute}${monitorViewPath}`} prefetch={false}>
      <span className="nav__link-label">{label}</span>
    </Link>
  )
}
