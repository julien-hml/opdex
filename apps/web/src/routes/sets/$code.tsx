import { useSuspenseQuery } from "@tanstack/react-query"
import { Link, createFileRoute, notFound } from "@tanstack/react-router"
import { ArrowLeftIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { CardLanguageTabs } from "@/components/cards/card-language-tabs"
import { CardTile } from "@/components/cards/card-tile"
import { PageTitle } from "@/components/layout/page-title"
import { usePreferences } from "@/hooks/use-preferences"
import { ApiError } from "@/lib/api"
import {
  type CardLanguage,
  defaultCardLanguage,
  isCardLanguage,
  pickSetName,
} from "@/lib/cards"
import { setQuery, setsQuery } from "@/lib/queries/sets"

type SetSearch = { lang?: CardLanguage }

const SetPage = () => {
  const { t } = useTranslation()
  const { code } = Route.useParams()
  const { locale } = usePreferences()
  const lang = Route.useSearch().lang ?? defaultCardLanguage(locale)
  const { data: set } = useSuspenseQuery(setQuery(code, lang))
  const { data: sets } = useSuspenseQuery(setsQuery)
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
        <ul className="grid grid-cols-2 gap-4 pt-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {set.cards.map((card, index) => (
            <li key={card.printId}>
              <CardTile card={card} index={index} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export const Route = createFileRoute("/sets/$code")({
  validateSearch: (search: Record<string, unknown>): SetSearch =>
    isCardLanguage(search.lang) ? { lang: search.lang } : {},
  loaderDeps: ({ search }) => ({ lang: search.lang }),
  loader: async ({ context, params, deps }) => {
    const lang = deps.lang ?? defaultCardLanguage(context.preferences.locale)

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
