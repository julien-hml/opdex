import { Link, createFileRoute, redirect } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { CardLanguageTabs } from "@/components/cards/card-language-tabs"
import { CollectionCards } from "@/components/collection/collection-cards"
import { CollectionSets } from "@/components/collection/collection-sets"
import { CollectionStats } from "@/components/collection/collection-stats"
import { PageTitle } from "@/components/layout/page-title"
import {
  preferredCardLanguage,
  useCardLanguage,
} from "@/hooks/use-card-language"
import {
  type CardLanguage,
  defaultCardLanguage,
  isCardLanguage,
} from "@/lib/cards"
import { collectionSummaryQuery } from "@/lib/queries/collection"
import { meQuery } from "@/lib/queries/me"
import { setsQuery } from "@/lib/queries/sets"
import { cn } from "@/lib/utils"

const VIEWS = ["sets", "cards", "duplicates"] as const

type View = (typeof VIEWS)[number]

type CollectionSearch = { lang?: CardLanguage; view?: View; card?: string }

const CollectionPage = () => {
  const { t } = useTranslation()
  const { defaultLanguage } = useCardLanguage()
  const search = Route.useSearch()
  const lang = search.lang ?? defaultLanguage
  const view = search.view ?? "sets"

  return (
    <main className="container mx-auto px-4 pb-16">
      <PageTitle kicker={t("collection.kicker")}>
        {t("collection.title")}
      </PageTitle>
      <CollectionStats lang={lang} />
      <CardLanguageTabs value={lang} />
      <nav className="flex gap-2 py-4">
        {VIEWS.map((option) => (
          <Link
            key={option}
            to="."
            search={(prev) => ({ ...prev, view: option })}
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
        <CollectionCards lang={lang} view={view} card={search.card} />
      )}
    </main>
  )
}

export const Route = createFileRoute("/collection/")({
  validateSearch: (search: Record<string, unknown>): CollectionSearch => ({
    ...(isCardLanguage(search.lang) ? { lang: search.lang } : {}),
    ...(VIEWS.includes(search.view as View)
      ? { view: search.view as View }
      : {}),
    ...(typeof search.card === "string" ? { card: search.card } : {}),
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
