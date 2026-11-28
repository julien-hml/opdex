import { SET_KINDS } from "@opdex/api/constants"
import { useSuspenseQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { usePreferences } from "@/hooks/use-preferences"
import { type CardLanguage, pickSetName } from "@/lib/cards"
import { collectionSummaryQuery } from "@/lib/queries/collection"
import { setsQuery } from "@/lib/queries/sets"
import { SetProgress } from "./set-progress"

// The collection's sets view: completion per set, in the /sets sections.
export const CollectionSets = ({ lang }: { lang: CardLanguage }) => {
  const { t } = useTranslation()
  const { locale } = usePreferences()
  const { data: summary } = useSuspenseQuery(collectionSummaryQuery(lang))
  const { data: sets } = useSuspenseQuery(setsQuery)

  return (
    <div className="flex flex-col gap-10">
      {SET_KINDS.map((kind) => {
        const ofKind = summary.sets.filter((set) => set.kind === kind)

        return ofKind.length === 0 ? null : (
          <section
            key={kind}
            aria-labelledby={`collection-kind-${kind}`}
            data-testid="collection-kind"
          >
            <h2
              id={`collection-kind-${kind}`}
              className="mb-4 text-sm font-black tracking-[0.2em] uppercase"
            >
              {t(`sets.kinds.${kind}`)}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {ofKind.map((set) => (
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
          </section>
        )
      })}
    </div>
  )
}
