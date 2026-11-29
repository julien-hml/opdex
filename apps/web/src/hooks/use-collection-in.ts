import { useQueries } from "@tanstack/react-query"
import { CARD_LANGUAGES, type CardLanguage } from "@/lib/cards"
import { quantitiesQuery, wantedQuery } from "@/lib/queries/collection"
import type { SetLanguage } from "@/lib/set-search"
import { useMe } from "./use-me"

const sumCopies = (maps: Record<string, number>[]) => {
  const total: Record<string, number> = {}

  for (const map of maps) {
    for (const [printId, quantity] of Object.entries(map)) {
      total[printId] = (total[printId] ?? 0) + quantity
    }
  }

  return total
}

// Copies owned per print and wanted prints, in one language or summed over
// Every language ("all"). `owned` is null until loaded (or signed out).
export const useCollectionIn = (lang: SetLanguage) => {
  const me = useMe()
  const languages: readonly CardLanguage[] =
    lang === "all" ? CARD_LANGUAGES : [lang]
  const enabled = Boolean(me)
  const owned = useQueries({
    queries: languages.map((l) => ({ ...quantitiesQuery(l), enabled })),
  })
  const wanted = useQueries({
    queries: languages.map((l) => ({ ...wantedQuery(l), enabled })),
  })

  return {
    owned: owned.every((query) => query.isSuccess)
      ? sumCopies(owned.map((query) => query.data))
      : null,
    wanted: new Set(wanted.flatMap((query) => query.data ?? [])),
  }
}
