import type { Database } from "../../db"
import { buildCatalog } from "./build-catalog"
import { githubReader, loadPacks } from "./load-packs"
import { persistCatalog } from "./persist-catalog"

// Full punk-records import (en, jp, fr): new sets and languages are added,
// Existing rows refreshed, nothing deleted. Used by the daily cron and the
// Admin refresh.
export const importCardCatalog = async (db: Database) =>
  persistCatalog(db, buildCatalog(await loadPacks(githubReader())))
