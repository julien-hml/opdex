import { useQueries } from "@tanstack/react-query"
import type { CardLanguage } from "@/lib/cards"
import { setValueQuery } from "@/lib/queries/collection"

// Value of the copies owned in a set, summed over the given languages (each
// Priced on its own market). Null while loading.
export const useSetValue = (setCode: string, languages: CardLanguage[]) => {
  const values = useQueries({
    queries: languages.map((lang) => setValueQuery(lang, setCode)),
  })

  return values.every((query) => query.isSuccess)
    ? values.reduce((total, query) => total + query.data, 0)
    : null
}
