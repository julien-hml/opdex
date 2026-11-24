import { existsSync } from "node:fs"
import { readFile, readdir } from "node:fs/promises"
import path from "node:path"
import type { DatasetReader } from "../src/lib/import/load-packs"

export const FIXTURE_DIR = path.resolve(
  import.meta.dirname,
  "../fixtures/punk-records",
)

// Reads a punk-records checkout (or the committed fixture) from disk.
export const fsReader = (root: string): DatasetReader => ({
  listPackIds: async (languageDir) => {
    const dir = path.join(root, languageDir, "data")

    if (!existsSync(dir)) {
      return []
    }

    return (await readdir(dir))
      .filter((file) => file.endsWith(".json"))
      .map((file) => file.replace(/\.json$/u, ""))
  },
  readJson: async <T>(file: string) => {
    const fullPath = path.join(root, file)

    return existsSync(fullPath)
      ? (JSON.parse(await readFile(fullPath, "utf8")) as T)
      : null
  },
})
