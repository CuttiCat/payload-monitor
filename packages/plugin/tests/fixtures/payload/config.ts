import path from "node:path"
import { sqliteAdapter } from "@payloadcms/db-sqlite"
import { buildConfig } from "payload"
import { monitorPlugin } from "@/plugin/plugin.js"
import { Users } from "./collections/index.js"
import { fixtureDatabasePath, fixtureDir } from "./paths.js"

export default buildConfig({
  secret: "payload-monitor-fixture-secret-value",
  typescript: { outputFile: path.join(fixtureDir, "types.ts") },
  graphQL: { disable: true },
  db: sqliteAdapter({
    client: { url: `file:${fixtureDatabasePath}` },
    push: true,
  }),
  collections: [Users],
  plugins: [monitorPlugin({ disks: [process.cwd()] })],
})
