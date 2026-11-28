import {
  Link,
  createFileRoute,
  redirect,
  useNavigate,
} from "@tanstack/react-router"
import { useCallback } from "react"
import { useTranslation } from "react-i18next"
import { CardLanguageTabs } from "@/components/cards/card-language-tabs"
import { CollectionCards } from "@/components/collection/collection-cards"
import { CollectionSets } from "@/components/collection/collection-sets"
import { CollectionStats } from "@/components/collection/collection-stats"
import { ListImageButton } from "@/components/collection/list-image/list-image-button"
import { PageTitle } from "@/components/layout/page-title"
import {
  preferredCardLanguage,
  useCardLanguage,
} from "@/hooks/use-card-language"
import { type CardListSearch, parseCardListSearch } from "@/lib/card-search"
import { defaultCardLanguage } from "@/lib/cards"
import { collectionSummaryQuery } from "@/lib/queries/collection"
import { meQuery } from "@/lib/queries/me"
import { setsQuery } from "@/lib/queries/sets"
import { cn } from "@/lib/utils"

const VIEWS = ["sets", "cards", "duplicates", "wanted"] as const

type View = (typeof VIEWS)[number]

type CollectionSearch = CardListSearch & { view?: View }

const CollectionPage = () => {
  const { t } = useTranslation()
  const { defaultLanguage } = useCardLanguage()
  const navigate = useNavigate({ from: "/collection/" })
  const { card, view = "sets", ...search } = Route.useSearch()
  const lang = search.lang ?? defaultLanguage

  const onFiltersChange = useCallback(
    (patch: Record<string, string | null>) =>
      navigate({
        search: (prev) => ({
          ...parseCardListSearch({ ...prev, ...patch, card: null }),
          ...(prev.view ? { view: prev.view } : {}),
        }),
        replace: true,
        resetScroll: false,
      }),
    [navigate],
  )

  return (
    <main className="container mx-auto px-4 pb-16">
      <PageTitle
        kicker={t("collection.kicker")}
        aside={<ListImageButton lang={lang} />}
      >
        {t("collection.title")}
      </PageTitle>
      <CollectionStats lang={lang} />
      <CardLanguageTabs value={lang} />
      <nav className="flex flex-wrap gap-2 py-4">
        {VIEWS.map((option) => (
          <Link
            key={option}
            to="."
            // Filters belong to the card views: switching view keeps them.
            search={({ card: _card, ...prev }) => ({ ...prev, view: option })}
            data-testid={`view-${option}`}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-bold transition",
              option === view
                ? "bg-foreground text-background"
                : "bg-muted hover:bg-accent",
            )}
          >
            {t(`collection.views.${option}`)}
          </Link>
        ))}
      </nav>
      {view === "sets" ? (
        <CollectionSets lang={lang} />
      ) : (
        <CollectionCards
          lang={lang}
          view={view}
          filters={search}
          onFiltersChange={onFiltersChange}
          card={card}
        />
      )}
    </main>
  )
}

export const Route = createFileRoute("/collection/")({
  validateSearch: (search: Record<string, unknown>): CollectionSearch => ({
    ...parseCardListSearch(search),
    ...(VIEWS.includes(search.view as View)
      ? { view: search.view as View }
      : {}),
  }),
  beforeLoad: async ({ context }) => {
    if (!(await context.queryClient.ensureQueryData(meQuery))) {
      throw redirect({ to: "/sign-in" })
    }
  },
  loaderDeps: ({ search }) => ({ lang: search.lang }),
  loader: ({ context, deps }) => {
    const lang =
      deps.lang ??
      defaultCardLanguage({
        locale: context.preferences.locale,
        cardLanguage: preferredCardLanguage(context.queryClient),
      })

    return Promise.all([
      context.queryClient.ensureQueryData(collectionSummaryQuery(lang)),
      context.queryClient.ensureQueryData(setsQuery),
    ])
  },
  component: CollectionPage,
})
