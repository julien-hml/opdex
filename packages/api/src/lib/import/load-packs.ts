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

// ~170 files are read: opening them all at once times out locally, and a
// Worker only keeps 6 connections open anyway.
const MAX_PARALLEL_READS = 6

const limitConcurrency = (max: number) => {
  let active = 0
  const queue: (() => void)[] = []

  return async <T>(task: () => Promise<T>): Promise<T> => {
    if (active >= max) {
      await new Promise<void>((resolve) => {
        queue.push(resolve)
      })
    }

    active += 1

    try {
      return await task()
    } finally {
      active -= 1
      queue.shift()?.()
    }
  }
}

// Packs are listed from `<language>/packs.json` (one entry per data file)
// Rather than the GitHub API, whose unauthenticated rate limit is shared by
// Every Worker on the same egress IP.
export const githubReader = (fetchFn: typeof fetch = fetch): DatasetReader => {
  const limit = limitConcurrency(MAX_PARALLEL_READS)
  const getJson = (path: string) =>
    limit(async () => {
      const response = await fetchFn(`${RAW_BASE}/${path}`)

      return {
        status: response.status,
        body: response.ok ? await response.json() : null,
      }
    })

  return {
    listPackIds: async (languageDir) => {
      const { status, body } = await getJson(`${languageDir}/packs.json`)

      if (!body) {
        throw new Error(`Listing ${languageDir} packs failed: ${status}`)
      }

      return Object.keys(body).filter((id) => /^\d+$/u.test(id))
    },
    readJson: async <T>(path: string) => (await getJson(path)).body as T | null,
  }
}
