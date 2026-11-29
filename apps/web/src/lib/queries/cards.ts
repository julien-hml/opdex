import type { Category, Color, PriceRange, Rarity } from "@opdex/api/constants"
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query"
import { api, unwrap, unwrapWithMeta } from "@/lib/api"
import type { CardLanguage } from "@/lib/cards"

export type CardFilters = {
  lang: CardLanguage
  q?: string
  set?: string
  color?: Color
  category?: Category
  rarity?: Rarity
  price?: PriceRange
}

const PAGE_SIZE = 60

export const cardsQuery = (filters: CardFilters) =>
  infiniteQueryOptions({
    queryKey: ["cards", filters],
    queryFn: async ({ pageParam }) => {
      const { result, meta } = await unwrapWithMeta(
        api.api.cards.$get({
          query: {
            ...filters,
            page: String(pageParam),
            pageSize: String(PAGE_SIZE),
          },
        }),
      )

      return { items: result, ...meta }
    },
    initialPageParam: 1,
    getNextPageParam: (last) => last.nextPage,
    staleTime: 10 * 60_000,
  })

export const cardQuery = (printId: string, lang: CardLanguage) =>
  queryOptions({
    queryKey: ["card", printId, lang],
    queryFn: () =>
      unwrap(
        api.api.cards[":printId"].$get({
          param: { printId },
          query: { lang },
        }),
      ),
    staleTime: 60 * 60_000,
  })
