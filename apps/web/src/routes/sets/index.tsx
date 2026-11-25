import type { SetSummary } from "@opdex/api"
import type { SetKind } from "@opdex/api/constants"
import { useSuspenseQuery } from "@tanstack/react-query"
import { Link, createFileRoute } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { PageTitle } from "@/components/layout/page-title"
import { usePreferences } from "@/hooks/use-preferences"
import { CARD_LANGUAGES, CARD_LANGUAGE_CODES, pickSetName } from "@/lib/cards"
import { setsQuery } from "@/lib/queries/sets"

const SetTile = ({ set }: { set: SetSummary }) => {
  const { locale } = usePreferences()
  const name = pickSetName(set.names, locale)

  return (
    <Link
      to="/sets/$code"
      params={{ code: set.code }}
      data-testid="set-tile"
      className="group bg-card hover:border-primary/60 hover:shadow-primary/10 relative flex flex-col gap-3 overflow-hidden rounded-xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg"
    >
      <span className="font-heading group-hover:text-primary text-3xl font-black tracking-tight uppercase italic transition-colors">
        {set.code}
      </span>
      <span className="text-muted-foreground line-clamp-2 min-h-10 text-sm font-semibold">
        {name}
      </span>
      <span className="flex flex-wrap gap-1.5">
        {CARD_LANGUAGES.filter((lang) => set.cardCounts[lang]).map((lang) => (
          <span
            key={lang}
            className="bg-muted flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-bold tabular-nums"
          >
            <span className="text-muted-foreground text-[10px] font-black">
              {CARD_LANGUAGE_CODES[lang]}
            </span>
            {set.cardCounts[lang]}
          </span>
        ))}
      </span>
    </Link>
  )
}

const SetsPage = () => {
  const { t } = useTranslation()
  const { data: sets } = useSuspenseQuery(setsQuery)
  const kinds = [...new Set(sets.map((set) => set.kind))]

  return (
    <main className="container mx-auto px-4 pb-16">
      <PageTitle kicker={t("sets.kicker", { count: sets.length })}>
        {t("sets.title")}
      </PageTitle>
      <div className="flex flex-col gap-10">
        {kinds.map((kind: SetKind) => (
          <section key={kind} aria-labelledby={`kind-${kind}`}>
            <h2
              id={`kind-${kind}`}
              className="mb-4 text-sm font-black tracking-[0.2em] uppercase"
            >
              {t(`sets.kinds.${kind}`)}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {sets
                .filter((set) => set.kind === kind)
                .map((set) => (
                  <SetTile key={set.id} set={set} />
                ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}

export const Route = createFileRoute("/sets/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(setsQuery),
  component: SetsPage,
})
