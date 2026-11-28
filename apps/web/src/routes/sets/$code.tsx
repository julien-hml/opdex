import { useSuspenseQuery } from "@tanstack/react-query"
import {
  Link,
  createFileRoute,
  notFound,
  useNavigate,
} from "@tanstack/react-router"
import { ArrowLeftIcon } from "lucide-react"
import { useCallback } from "react"
import { useTranslation } from "react-i18next"
import { CardFilters } from "@/components/cards/card-filters"
import { CardLanguageTabs } from "@/components/cards/card-language-tabs"
import { CardDetailDialog } from "@/components/cards/detail/card-detail-dialog"
import { FilteredCardGrid } from "@/components/cards/filtered-card-grid"
import { SetCollectionPanel } from "@/components/collection/set-collection-panel"
import { PageTitle } from "@/components/layout/page-title"
import {
  preferredCardLanguage,
  useCardLanguage,
} from "@/hooks/use-card-language"
import { useMe } from "@/hooks/use-me"
import { usePreferences } from "@/hooks/use-preferences"
import { ApiError } from "@/lib/api"
import { type CardListSearch, parseCardListSearch } from "@/lib/card-search"
import { defaultCardLanguage, pickSetName } from "@/lib/cards"
import { filterCards } from "@/lib/filter-cards"
import { setQuery, setsQuery } from "@/lib/queries/sets"

// The /cards search params, minus the set (it is the page).
type SetSearch = Omit<CardListSearch, "set">

const SetPage = () => {
  const { t } = useTranslation()
  const { code } = Route.useParams()
  const { locale } = usePreferences()
  const { defaultLanguage } = useCardLanguage()
  const navigate = useNavigate({ from: "/sets/$code" })
  const me = useMe()
  const search = Route.useSearch()
  const lang = search.lang ?? defaultLanguage
  const { data: set } = useSuspenseQuery(setQuery(code, lang))
  const { data: sets } = useSuspenseQuery(setsQuery)
  const counts = sets.find((s) => s.code === code)?.cardCounts ?? {}
  const cards = filterCards(set.cards, search)

  const onFiltersChange = useCallback(
    (patch: Record<string, string | null>) =>
      navigate({
        search: (prev) => {
          const { set: _set, ...next } = parseCardListSearch({
            ...prev,
            ...patch,
            card: null,
          })

          return next
        },
        replace: true,
        resetScroll: false,
      }),
    [navigate],
  )

  return (
    <main className="container mx-auto px-4 pb-16">
      <Link
        to="/sets"
        className="text-muted-foreground hover:text-foreground mt-6 inline-flex items-center gap-1 text-sm font-semibold"
      >
        <ArrowLeftIcon className="size-4" />
        {t("sets.title")}
      </Link>
      <PageTitle
        kicker={`${set.code} · ${t(`sets.kinds.${set.kind}`)}`}
        aside={
          <span className="text-muted-foreground text-sm font-bold">
            {t("sets.cardCount", { count: set.cards.length })}
          </span>
        }
      >
        {pickSetName(set.names, locale) ?? set.code}
      </PageTitle>
      {me && set.cards.length > 0 ? (
        <SetCollectionPanel cards={set.cards} lang={lang} setCode={set.code} />
      ) : null}
      <div className="flex flex-col gap-4">
        {set.cards.length > 0 ? (
          <CardFilters
            search={search}
            onChange={onFiltersChange}
            setCodes={null}
          />
        ) : null}
        <CardLanguageTabs value={lang} counts={counts} />
      </div>
      {set.cards.length === 0 ? (
        <p
          className="text-muted-foreground py-16 text-center"
          data-testid="set-empty"
        >
          {t("sets.notReleased", { language: t(`cardLanguages.${lang}`) })}
        </p>
      ) : (
        <FilteredCardGrid cards={cards} selected={search.card} />
      )}
      <CardDetailDialog
        printId={search.card}
        language={lang}
        ids={cards.map((card) => card.printId)}
      />
    </main>
  )
}

export const Route = createFileRoute("/sets/$code")({
  validateSearch: (search: Record<string, unknown>): SetSearch => {
    const { set: _set, ...parsed } = parseCardListSearch(search)

    return parsed
  },
  loaderDeps: ({ search }) => ({ lang: search.lang }),
  loader: async ({ context, params, deps }) => {
    const lang =
      deps.lang ??
      defaultCardLanguage({
        locale: context.preferences.locale,
        cardLanguage: preferredCardLanguage(context.queryClient),
      })

    try {
      await Promise.all([
        context.queryClient.ensureQueryData(setQuery(params.code, lang)),
        context.queryClient.ensureQueryData(setsQuery),
      ])
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        throw notFound()
      }

      throw error
    }
  },
  component: SetPage,
})
