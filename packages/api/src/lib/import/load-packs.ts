import { CARD_LANGUAGES, type CardLanguage } from "../cards/constants"
import type { RawCard, RawPack } from "./types"

// Directory names used by the punk-records dataset.
const LANGUAGE_DIRS: Record<CardLanguage, string> = {
  en: "english",
  jp: "japanese",
  fr: "french",
}

type PackTitle = { title_parts: { label: string | null; title: string | null } }

// Where the dataset lives: GitHub for real imports, the filesystem for the
// Committed fixture used by tests and e2e.
export type DatasetReader = {
  listPackIds: (languageDir: string) => Promise<string[]>
  readJson: <T>(path: string) => Promise<T | null>
}

const loadLanguage = async (reader: DatasetReader, language: CardLanguage) => {
  const dir = LANGUAGE_DIRS[language]
  const titles =
    (await reader.readJson<Partial<Record<string, PackTitle>>>(
      `${dir}/packs.json`,
    )) ?? {}
  const packIds = await reader.listPackIds(dir)

  return Promise.all(
    packIds.map(async (packId): Promise<RawPack> => {
      const parts = titles[packId]?.title_parts

      return {
        language,
        packId,
        label: parts?.label ?? null,
        title: parts?.title ?? null,
        cards:
          (await reader.readJson<RawCard[]>(`${dir}/data/${packId}.json`)) ??
          [],
      }
    }),
  )
}

export const loadPacks = async (reader: DatasetReader) =>
  (
    await Promise.all(
      CARD_LANGUAGES.map((language) => loadLanguage(reader, language)),
    )
  ).flat()

const REPOSITORY = "buhbbl/punk-records"
const RAW_BASE = `https://raw.githubusercontent.com/${REPOSITORY}/main`

export const githubReader = (fetchFn: typeof fetch = fetch): DatasetReader => ({
  listPackIds: async (languageDir) => {
    const response = await fetchFn(
      `https://api.github.com/repos/${REPOSITORY}/contents/${languageDir}/data`,
      { headers: { "user-agent": "opdex-importer" } },
    )
    const entries = (await response.json()) as { name: string }[]

    return entries
      .map(({ name }) => name.replace(/\.json$/u, ""))
      .filter((name) => /^\d+$/u.test(name))
  },
  readJson: async <T>(path: string) => {
    const response = await fetchFn(`${RAW_BASE}/${path}`)

    return response.ok ? ((await response.json()) as T) : null
  },
})
