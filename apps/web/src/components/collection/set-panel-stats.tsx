import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { usePreferences } from "@/hooks/use-preferences"
import { formatEuros } from "@/lib/money"
import type { setCollectionStats } from "@/lib/set-collection-stats"
import { Stat } from "./collection-cards"

type SetPanelStatsProps = {
  stats: ReturnType<typeof setCollectionStats>
  // Euro cents, null while loading.
  value: number | null
}

// The collection page's stat tiles, for one set: missing (a link to them),
// Copies, duplicates, wanted and value.
export const SetPanelStats = ({ stats, value }: SetPanelStatsProps) => {
  const { t } = useTranslation()
  const { locale } = usePreferences()

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {/* Lists them: the missing filter of the grid below. */}
      <Link
        to="."
        search={
          ((prev: Record<string, unknown>) => ({
            ...prev,
            owned: "missing",
            card: null,
          })) as never
        }
        replace
        resetScroll={false}
        className="hover:[&>div]:border-primary [&_p:last-child]:text-primary"
        data-testid="set-panel-show-missing"
      >
        <Stat
          label={t("setPanel.missing")}
          value={stats.missing}
          testId="set-panel-missing"
        />
      </Link>
      <Stat
        label={t("collection.copies")}
        value={stats.copies}
        testId="set-panel-copies"
      />
      <Stat
        label={t("collection.duplicatesLabel")}
        value={stats.duplicates}
        testId="set-panel-duplicates"
      />
      <Stat
        label={t("collection.wantedLabel")}
        value={stats.wanted}
        testId="set-panel-wanted"
      />
      <Stat
        label={t("collection.value")}
        value={formatEuros(value, locale)}
        testId="set-panel-value"
      />
    </div>
  )
}
