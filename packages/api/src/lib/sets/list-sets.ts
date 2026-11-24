import { count, eq } from "drizzle-orm"
import type { Database } from "../../db"
import { cardPrintLocalizations, setReleases, sets } from "../../db/schema"
import { type CardLanguage, SET_KINDS } from "../cards/constants"

type LanguageMap<T> = Partial<Record<CardLanguage, T>>

export type SetSummary = {
  id: string
  code: string
  kind: (typeof SET_KINDS)[number]
  names: LanguageMap<string | null>
  cardCounts: LanguageMap<number>
}

// All sets with their per-language names and card counts, boosters first.
export const listSets = async (db: Database): Promise<SetSummary[]> => {
  const [rows, releases, counts] = await Promise.all([
    db.select().from(sets),
    db.select().from(setReleases),
    db
      .select({
        setId: cardPrintLocalizations.setId,
        language: cardPrintLocalizations.language,
        total: count(),
      })
      .from(cardPrintLocalizations)
      .groupBy(cardPrintLocalizations.setId, cardPrintLocalizations.language),
  ])

  return rows
    .sort(
      (a, b) =>
        SET_KINDS.indexOf(a.kind) - SET_KINDS.indexOf(b.kind) ||
        a.key.localeCompare(b.key),
    )
    .map((set) => ({
      id: set.id,
      code: set.code,
      kind: set.kind,
      names: Object.fromEntries(
        releases
          .filter((release) => release.setId === set.id)
          .map((release) => [release.language, release.name]),
      ),
      cardCounts: Object.fromEntries(
        counts
          .filter((row) => row.setId === set.id)
          .map((row) => [row.language, row.total]),
      ),
    }))
}

export const getSetByCode = async (db: Database, code: string) => {
  const set = (
    await db.select().from(sets).where(eq(sets.code, code)).limit(1)
  ).at(0)

  if (!set) {
    return null
  }

  const releases = await db
    .select()
    .from(setReleases)
    .where(eq(setReleases.setId, set.id))

  return {
    ...set,
    names: Object.fromEntries(
      releases.map((release) => [release.language, release.name]),
    ) as SetSummary["names"],
  }
}
