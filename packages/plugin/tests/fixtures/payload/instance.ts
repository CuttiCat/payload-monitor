import { mkdir, rm } from "node:fs/promises"
import { getPayload, type Payload } from "payload"
import config from "./config.ts"
import { fixtureDataDir } from "./paths.ts"

/** Shared Payload instance for plugin HTTP tests. */
export const payload = await bootFixturePayload()

async function bootFixturePayload(): Promise<Payload> {
  await rm(fixtureDataDir, { recursive: true, force: true })
  await mkdir(fixtureDataDir, { recursive: true })
  return getPayload({ config })
}
