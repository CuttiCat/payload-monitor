import path from "node:path"
import { fileURLToPath } from "node:url"

/** Root directory of the fixture Payload application. */
export const fixtureDir = path.dirname(fileURLToPath(import.meta.url))

/** Runtime data for the fixture. Git-ignored. */
export const fixtureDataDir = path.join(fixtureDir, ".data")

/** SQLite database file used by the fixture boot. */
export const fixtureDatabasePath = path.join(fixtureDataDir, "payload.db")
