import { useSuspenseInfiniteQuery } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useCallback, useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import { CardFilters } from "@/components/cards/card-filters"
import { CardGrid } from "@/components/cards/card-grid"
import { CardLanguageTabs } from "@/components/cards/card-language-tabs"
import { CardDetailDialog } from "@/components/cards/detail/card-detail-dialog"
import { PageTitle } from "@/components/layout/page-title"
import { Button } from "@/components/ui/button"
import {
  preferredCardLanguage,
  useCardLanguage,
} from "@/hooks/use-card-language"
import { useOwnedQuantities } from "@/hooks/use-owned"
import { parseCardListSearch } from "@/lib/card-search"
import { defaultCardLanguage } from "@/lib/cards"
import { cardsQuery } from "@/lib/queries/cards"
import { setsQuery } from "@/lib/queries/sets"

const CardsPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate({ from: "/cards" })
  const { defaultLanguage } = useCardLanguage()
  const { card, ...search } = Route.useSearch()
  const lang = search.lang ?? defaultLanguage
  const query = useSuspenseInfiniteQuery(cardsQuery({ ...search, lang }))
  const cards = query.data.pages.flatMap((page) => page.items)
  const total = query.data.pages[0]?.total ?? 0
  const sentinel = useRef<HTMLDivElement>(null)
  const owned = useOwnedQuantities(lang)

  const onFiltersChange = useCallback(
    (patch: Record<string, string | null>) =>
      navigate({
        search: (prev) =>
          parseCardListSearch({ ...prev, ...patch, card: null }),
        replace: true,
        resetScroll: false,
      }),
    [navigate],
  )

  // Infinite scroll: load the next page when the sentinel becomes visible.
  useEffect(() => {
    const element = sentinel.current
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          query.hasNextPage &&
          !query.isFetchingNextPage
        ) {
          void query.fetchNextPage()
        }
      },
      { rootMargin: "800px" },
    )

    if (element) {
      observer.observe(element)
    }

    return () => observer.disconnect()
  }, [query])

  return (
    <main className="container mx-auto px-4 pb-16">
      <PageTitle
        kicker={t("cards.kicker")}
        aside={
          <span
            className="text-muted-foreground text-sm font-bold"
            data-testid="card-total"
          >
            {t("sets.cardCount", { count: total })}
          </span>
        }
      >
        {t("cards.title")}
      </PageTitle>
      <div className="flex flex-col gap-4">
        <CardFilters search={search} onChange={onFiltersChange} />
        <CardLanguageTabs value={lang} />
      </div>
      <div className="pt-6">
        {cards.length === 0 ? (
          <p
            className="text-muted-foreground py-16 text-center"
            data-testid="cards-empty"
          >
            {t("cards.empty")}
          </p>
        ) : (
          <CardGrid cards={cards} selected={card} quantities={owned} />
        )}
        <div ref={sentinel} className="flex justify-center pt-8">
          {query.hasNextPage ? (
            <Button
              variant="outline"
              disabled={query.isFetchingNextPage}
              onClick={() => void query.fetchNextPage()}
            >
              {t("cards.loadMore")}
            </Button>
          ) : null}
        </div>
      </div>
      <CardDetailDialog
        printId={card}
        language={lang}
        ids={cards.map((c) => c.printId)}
      />
    </main>
  )
}

export const Route = createFileRoute("/cards")({
  validateSearch: parseCardListSearch,
  loaderDeps: ({ search: { card: _card, ...search } }) => search,
  loader: async ({ context, deps }) => {
    const lang =
      deps.lang ??
      defaultCardLanguage({
        locale: context.preferences.locale,
        cardLanguage: preferredCardLanguage(context.queryClient),
      })

    await Promise.all([
      context.queryClient.ensureInfiniteQueryData(
        cardsQuery({ ...deps, lang }),
      ),
      context.queryClient.ensureQueryData(setsQuery),
    ])
  },
  component: CardsPage,
})
