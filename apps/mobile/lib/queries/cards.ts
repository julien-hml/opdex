import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query"
import { api, unwrap, unwrapWithMeta } from "@/lib/api"
import type { CardLanguage } from "@/lib/cards"

const PAGE_SIZE = 48

export const cardSearchQuery = ({
  lang,
  q,
}: {
  lang: CardLanguage
  q: string
}) =>
  infiniteQueryOptions({
    queryKey: ["cards", { lang, q }],
    queryFn: async ({ pageParam }) => {
      const { result, meta } = await unwrapWithMeta(
        api.api.cards.$get({
          query: {
            lang,
            ...(q ? { q } : {}),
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
