import type { Category, Color, PriceRange, Rarity } from "@opdex/api/constants"
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query"
import { api, unwrap, unwrapWithMeta } from "@/lib/api"
import type { CardLanguage } from "@/lib/cards"
import type { ListSort } from "@/lib/sort-cards"

export type CardFilters = {
  lang: CardLanguage
  q?: string
  set?: string
  color?: Color
  category?: Category
  rarity?: Rarity
  price?: PriceRange
  sort?: ListSort
}

const PAGE_SIZE = 60

// The copies owned only sort the collection: /cards keeps its number order.
export const cardsQuery = ({ sort, ...rest }: CardFilters) => {
  const filters = { ...rest, ...(sort && sort !== "copies" ? { sort } : {}) }

  return infiniteQueryOptions({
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
}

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

// A print's Cardmarket trend over the last year, in the language's market
// (price chart). Loaded after the card: it does not hold up the detail.
export const priceHistoryQuery = (printId: string, lang: CardLanguage) =>
  queryOptions({
    queryKey: ["card", printId, lang, "prices"],
    queryFn: () =>
      unwrap(
        api.api.cards[":printId"].prices.$get({
          param: { printId },
          query: { lang },
        }),
      ),
    staleTime: 60 * 60_000,
  })
