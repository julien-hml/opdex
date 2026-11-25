import { FIXTURE_DIR, fsReader } from "../../scripts/fs-reader"
import type { Database } from "../../src/db"
import { buildCatalog } from "../../src/lib/import/build-catalog"
import { loadPacks } from "../../src/lib/import/load-packs"
import { persistCatalog } from "../../src/lib/import/persist-catalog"

// Imports the committed fixture (ST-01, OP-01, OP-09, EB-01 in en/jp/fr).
export const seedFixtureCatalog = async (db: Database) =>
  persistCatalog(db, buildCatalog(await loadPacks(fsReader(FIXTURE_DIR))))
