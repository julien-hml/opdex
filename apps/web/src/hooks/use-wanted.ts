import { useQuery } from "@tanstack/react-query"
import type { CardLanguage } from "@/lib/cards"
import { wantedQuery } from "@/lib/queries/collection"
import { useMe } from "./use-me"

// Print ids the signed-in user wants in a language (empty for visitors).
export const useWantedIds = (lang: CardLanguage) => {
  const me = useMe()
  const { data = [] } = useQuery({ ...wantedQuery(lang), enabled: Boolean(me) })

  return new Set(data)
}
