import { useSuspenseQuery } from "@tanstack/react-query"
import { Link, createFileRoute, notFound } from "@tanstack/react-router"
import { ArrowLeftIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { CardGrid } from "@/components/cards/card-grid"
import { CardLanguageTabs } from "@/components/cards/card-language-tabs"
import { CardDetailDialog } from "@/components/cards/detail/card-detail-dialog"
import { PageTitle } from "@/components/layout/page-title"
import {
  preferredCardLanguage,
  useCardLanguage,
} from "@/hooks/use-card-language"
import { useOwnedQuantities } from "@/hooks/use-owned"
import { usePreferences } from "@/hooks/use-preferences"
import { ApiError } from "@/lib/api"
import {
  type CardLanguage,
  defaultCardLanguage,
  isCardLanguage,
  pickSetName,
} from "@/lib/cards"
import { setQuery, setsQuery } from "@/lib/queries/sets"

type SetSearch = { lang?: CardLanguage; card?: string }

const SetPage = () => {
  const { t } = useTranslation()
  const { code } = Route.useParams()
  const { locale } = usePreferences()
  const { defaultLanguage } = useCardLanguage()
  const search = Route.useSearch()
  const lang = search.lang ?? defaultLanguage
  const { data: set } = useSuspenseQuery(setQuery(code, lang))
  const { data: sets } = useSuspenseQuery(setsQuery)
  const owned = useOwnedQuantities(lang)
  const counts = sets.find((s) => s.code === code)?.cardCounts ?? {}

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
      <CardLanguageTabs value={lang} counts={counts} />
      {set.cards.length === 0 ? (
        <p
          className="text-muted-foreground py-16 text-center"
          data-testid="set-empty"
        >
          {t("sets.notReleased", { language: t(`cardLanguages.${lang}`) })}
        </p>
      ) : (
        <div className="pt-6">
          <CardGrid
            cards={set.cards}
            selected={search.card}
            quantities={owned}
          />
        </div>
      )}
      <CardDetailDialog
        printId={search.card}
        language={lang}
        ids={set.cards.map((card) => card.printId)}
      />
    </main>
  )
}

export const Route = createFileRoute("/sets/$code")({
  validateSearch: (search: Record<string, unknown>): SetSearch => ({
    ...(isCardLanguage(search.lang) ? { lang: search.lang } : {}),
    ...(typeof search.card === "string" ? { card: search.card } : {}),
  }),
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
