import { queryOptions } from "@tanstack/react-query"
import { api, unwrap } from "@/lib/api"
import type { CardLanguage } from "@/lib/cards"

export const setsQuery = queryOptions({
  queryKey: ["sets"],
  queryFn: () => unwrap(api.api.sets.$get()),
  staleTime: 60 * 60_000,
})

export const setQuery = (code: string, lang: CardLanguage) =>
  queryOptions({
    queryKey: ["sets", code, lang],
    queryFn: () =>
      unwrap(api.api.sets[":code"].$get({ param: { code }, query: { lang } })),
    staleTime: 60 * 60_000,
  })
