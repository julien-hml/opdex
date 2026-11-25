import { useQuery } from "@tanstack/react-query"
import type { CardLanguage } from "@/lib/cards"
import { quantitiesQuery } from "@/lib/queries/collection"
import { useMe } from "./use-me"

// Copies owned per print in a language, `{}` for visitors.
export const useOwnedQuantities = (lang: CardLanguage) => {
  const me = useMe()
  const { data = {} } = useQuery({
    ...quantitiesQuery(lang),
    enabled: Boolean(me),
  })

  return data
}
