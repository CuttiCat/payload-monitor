import path from "node:path"
import { sqliteAdapter } from "@payloadcms/db-sqlite"
import { buildConfig } from "payload"
import sharp from "sharp"
import { payloadMonitorPlugin } from "../../../lib/plugin/payload-monitor-plugin.js"
import { Users } from "./collections/index.js"
import { fixtureDatabasePath, fixtureDir } from "./paths.js"

export default buildConfig({
  secret: "payload-monitor-fixture-secret-value",
  sharp,
  typescript: { outputFile: path.join(fixtureDir, "types.ts") },
  graphQL: { disable: true },
  db: sqliteAdapter({
    client: { url: `file:${fixtureDatabasePath}` },
    push: true,
  }),
  collections: [Users],
  plugins: [payloadMonitorPlugin({ disks: [process.cwd()] })],
})
