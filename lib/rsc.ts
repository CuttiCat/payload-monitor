/**
 * Server Components for the Payload import map.
 *
 * Keep these off `./client` so Next does not treat the admin view as a Client
 * Component (the view must wrap `DefaultTemplate`).
 */
export { MonitorNavLink } from "./admin/MonitorNavLink.js"
export { MonitorView } from "./admin/MonitorView.js"
