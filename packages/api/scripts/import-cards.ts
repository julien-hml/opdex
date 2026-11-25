import { createDatabase } from "../src/db"
import { buildCatalog } from "../src/lib/import/build-catalog"
import { githubReader, loadPacks } from "../src/lib/import/load-packs"
import { persistCatalog } from "../src/lib/import/persist-catalog"
import { logger } from "../src/lib/logger/logger"
import { FIXTURE_DIR, fsReader } from "./fs-reader"
import "./load-env"

// Usage:
//   pnpm cards:import              # full dataset from GitHub (en, jp, fr)
//   pnpm cards:import --dir <path> # a local punk-records checkout
//   pnpm db:seed                   # the small committed fixture
const args = process.argv.slice(2)
const dirIndex = args.indexOf("--dir")

const reader = (() => {
  if (args.includes("--fixture")) {
    return fsReader(FIXTURE_DIR)
  }

  return dirIndex === -1 ? githubReader() : fsReader(args[dirIndex + 1])
})()

const url =
  process.env.NODE_ENV === "test"
    ? process.env.DATABASE_URL_TEST
    : process.env.DATABASE_URL

if (!url) {
  throw new Error("DATABASE_URL is required")
}

const database = createDatabase(url)

logger.info({}, "Loading card packs...")
const packs = await loadPacks(reader)
const catalog = buildCatalog(packs)

logger.info({ packs: packs.length }, "Persisting catalog...")
const counts = await persistCatalog(database.db, catalog)

logger.info(counts, "Card catalog imported")
await database.close()
