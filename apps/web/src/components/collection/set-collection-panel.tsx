import type { CardSummary } from "@opdex/api"
import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { useOwnedQuantities } from "@/hooks/use-owned"
import { useWantedIds } from "@/hooks/use-wanted"
import type { CardLanguage } from "@/lib/cards"
import { setCollectionStats } from "@/lib/set-collection-stats"
import { cn } from "@/lib/utils"
import { TradeListBanner } from "./trade-list-banner"

const Figure = ({
  value,
  label,
  testId,
  accent,
}: {
  value: number
  label: string
  testId: string
  accent?: boolean
}) => (
  <span className="flex items-baseline gap-1.5">
    <span
      className={cn(
        "text-xl font-black italic tabular-nums",
        accent && "text-primary",
      )}
      data-testid={testId}
    >
      {value}
    </span>
    <span className="text-muted-foreground text-sm font-semibold">{label}</span>
  </span>
)

// Missing (a link to them), copies, duplicates, wanted.
const PanelFigures = ({
  stats,
}: {
  stats: ReturnType<typeof setCollectionStats>
}) => {
  const { t } = useTranslation()

  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2">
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
        className="hover:underline"
        data-testid="set-panel-show-missing"
      >
        <Figure
          value={stats.missing}
          label={t("setPanel.missing")}
          testId="set-panel-missing"
          accent
        />
      </Link>
      <Figure
        value={stats.copies}
        label={t("setPanel.copies")}
        testId="set-panel-copies"
      />
      <Figure
        value={stats.duplicates}
        label={t("setPanel.duplicates")}
        testId="set-panel-duplicates"
      />
      <Figure
        value={stats.wanted}
        label={t("setPanel.wanted")}
        testId="set-panel-wanted"
      />
    </div>
  )
}

// "My progress" on a set page (signed-in users): owned / total, the bar, the
// Breakdown, and the trade list with its image.
export const SetCollectionPanel = ({
  cards,
  lang,
  setCode,
}: {
  cards: CardSummary[]
  lang: CardLanguage
  setCode: string
}) => {
  const { t } = useTranslation()
  const stats = setCollectionStats(
    cards,
    useOwnedQuantities(lang),
    useWantedIds(lang),
  )

  return (
    <section
      className="bg-card mt-2 mb-6 overflow-hidden rounded-2xl border"
      aria-label={t("setPanel.title")}
      data-testid="set-collection-panel"
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span
            className="text-4xl font-black italic tabular-nums"
            data-testid="set-panel-owned"
          >
            {stats.owned}
          </span>
          <span className="text-muted-foreground font-bold">
            / {t("sets.cardCount", { count: stats.total })}
          </span>
          <span
            className="text-primary text-2xl font-black italic tabular-nums"
            data-testid="set-panel-percent"
          >
            {stats.percent} %
          </span>
        </div>
        <div
          className="bg-muted h-2.5 overflow-hidden rounded-full"
          role="progressbar"
          aria-valuenow={stats.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t("collection.completion", { code: setCode })}
        >
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-500",
              stats.percent === 100
                ? "bg-emerald-500"
                : "from-primary bg-gradient-to-r to-rose-400",
            )}
            style={{ width: `${stats.percent}%` }}
          />
        </div>
        <PanelFigures stats={stats} />
      </div>
      <TradeListBanner
        lang={lang}
        setCode={setCode}
        wanted={stats.wanted}
        duplicates={stats.duplicates}
      />
    </section>
  )
}
