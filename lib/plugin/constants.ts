/** REST path registered on the Payload config (mounted under `routes.api`). */
export const monitorEndpointPath = "/cutticat-monitor"

/** Admin view path relative to `routes.admin`. */
export const monitorViewPath = "/monitor"

/** Admin view key on `admin.components.views`. */
export const monitorViewKey = "cutticatMonitor"

/** How often the admin dashboard refetches, in milliseconds. */
export const monitorPollIntervalMs = 5000

/** Percent at or above which a bar turns warning. */
export const monitorWarnPercent = 75

/** Percent at or above which a bar turns danger. */
export const monitorDangerPercent = 90
