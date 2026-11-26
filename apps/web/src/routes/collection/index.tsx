import { useSuspenseQuery } from "@tanstack/react-query"
import { Link, createFileRoute, redirect } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { CardLanguageTabs } from "@/components/cards/card-language-tabs"
import { CollectionCards, Stat } from "@/components/collection/collection-cards"
import { SetProgress } from "@/components/collection/set-progress"
import { PageTitle } from "@/components/layout/page-title"
import {
  preferredCardLanguage,
  useCardLanguage,
} from "@/hooks/use-card-language"
import { usePreferences } from "@/hooks/use-preferences"
import {
  type CardLanguage,
  defaultCardLanguage,
  isCardLanguage,
  pickSetName,
} from "@/lib/cards"
import { formatEuros } from "@/lib/money"
import { collectionSummaryQuery } from "@/lib/queries/collection"
import { meQuery } from "@/lib/queries/me"
import { setsQuery } from "@/lib/queries/sets"
import { cn } from "@/lib/utils"

const VIEWS = ["sets", "cards", "duplicates"] as const

type View = (typeof VIEWS)[number]

type CollectionSearch = { lang?: CardLanguage; view?: View; card?: string }

const CollectionPage = () => {
  const { t } = useTranslation()
  const { locale } = usePreferences()
  const { defaultLanguage } = useCardLanguage()
  const search = Route.useSearch()
  const lang = search.lang ?? defaultLanguage
  const view = search.view ?? "sets"
  const { data: summary } = useSuspenseQuery(collectionSummaryQuery(lang))
  const { data: sets } = useSuspenseQuery(setsQuery)

  return (
    <main className="container mx-auto px-4 pb-16">
      <PageTitle kicker={t("collection.kicker")}>
        {t("collection.title")}
      </PageTitle>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:max-w-3xl sm:grid-cols-4">
        <Stat
          label={t("collection.unique")}
          value={summary.unique}
          testId="stat-unique"
        />
        <Stat
          label={t("collection.copies")}
          value={summary.copies}
          testId="stat-copies"
        />
        <Stat
          label={t("collection.duplicatesLabel")}
          value={summary.duplicates}
          testId="stat-duplicates"
        />
        <Stat
          label={t("collection.value")}
          value={formatEuros(summary.value, locale)}
          testId="stat-value"
        />
      </div>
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
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {summary.sets.map((set) => (
            <SetProgress
              key={set.code}
              {...set}
              lang={lang}
              name={pickSetName(
                sets.find((s) => s.code === set.code)?.names ?? {},
                locale,
              )}
            />
          ))}
        </div>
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
