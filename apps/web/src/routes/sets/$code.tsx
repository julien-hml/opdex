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
import { OwnershipFilter } from "@/components/collection/ownership-filter"
import { SetCollectionPanel } from "@/components/collection/set-collection-panel"
import { PageTitle } from "@/components/layout/page-title"
import { preferredCardLanguage } from "@/hooks/use-card-language"
import { useMe } from "@/hooks/use-me"
import { usePreferences } from "@/hooks/use-preferences"
import { useSetPage } from "@/hooks/use-set-page"
import { ApiError } from "@/lib/api"
import { defaultCardLanguage, pickSetName } from "@/lib/cards"
import { setQuery, setsQuery } from "@/lib/queries/sets"
import { parseSetSearch } from "@/lib/set-search"

const SetPage = () => {
  const { t } = useTranslation()
  const { code } = Route.useParams()
  const { locale } = usePreferences()
  const navigate = useNavigate({ from: "/sets/$code" })
  const me = useMe()
  const search = Route.useSearch()
  const page = useSetPage(code, search)
  const { set, lang, cards } = page

  const onFiltersChange = useCallback(
    (patch: Record<string, string | null>) =>
      navigate({
        search: (prev) => parseSetSearch({ ...prev, ...patch, card: null }),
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
      {me && page.setCards.length > 0 ? (
        <SetCollectionPanel
          cards={page.setCards}
          owned={page.collection.owned ?? {}}
          wanted={page.collection.wanted}
          lang={page.all ? null : lang}
          setCode={set.code}
          value={page.value}
        />
      ) : null}
      <div className="flex flex-col gap-4">
        {page.setCards.length > 0 ? (
          <>
            <CardFilters
              search={search}
              onChange={onFiltersChange}
              setCodes={null}
            />
            <OwnershipFilter value={search.owned} counts={page.ownership} />
          </>
        ) : null}
        <CardLanguageTabs
          value={page.tab}
          counts={page.counts}
          withAll={me !== null}
        />
      </div>
      {page.setCards.length === 0 ? (
        <p
          className="text-muted-foreground py-16 text-center"
          data-testid="set-empty"
        >
          {t("sets.notReleased", { language: t(`cardLanguages.${lang}`) })}
        </p>
      ) : (
        <FilteredCardGrid
          cards={cards}
          selected={search.card}
          // Tiles of several languages: the copies are set in the detail.
          controls={!page.all}
        />
      )}
      <CardDetailDialog
        printId={search.card}
        language={page.openLanguage}
        ids={cards.map((card) => card.printId)}
      />
    </main>
  )
}

export const Route = createFileRoute("/sets/$code")({
  validateSearch: parseSetSearch,
  loaderDeps: ({ search }) => ({ lang: search.lang }),
  loader: async ({ context, params, deps }) => {
    const lang =
      deps.lang && deps.lang !== "all"
        ? deps.lang
        : defaultCardLanguage({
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
