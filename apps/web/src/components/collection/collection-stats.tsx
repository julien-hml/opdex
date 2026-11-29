import { useSuspenseQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { usePreferences } from "@/hooks/use-preferences"
import type { CardLanguage } from "@/lib/cards"
import { formatEuros } from "@/lib/money"
import { collectionSummaryQuery } from "@/lib/queries/collection"
import { Stat } from "./collection-cards"

// Totals of the collection in one language.
export const CollectionStats = ({ lang }: { lang: CardLanguage }) => {
  const { t } = useTranslation()
  const { locale } = usePreferences()
  const { data: summary } = useSuspenseQuery(collectionSummaryQuery(lang))

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:max-w-5xl lg:grid-cols-5">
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
        label={t("collection.wantedLabel")}
        value={summary.wanted}
        testId="stat-wanted"
      />
      <Stat
        label={t("collection.value")}
        value={formatEuros(summary.value, locale)}
        testId="stat-value"
      />
    </div>
  )
}
