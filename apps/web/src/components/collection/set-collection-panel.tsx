import type { CardSummary } from "@opdex/api"
import { useTranslation } from "react-i18next"
import type { CardLanguage } from "@/lib/cards"
import { setCollectionStats } from "@/lib/set-collection-stats"
import { cn } from "@/lib/utils"
import { ListImageButton } from "./list-image/list-image-button"
import { SetPanelStats } from "./set-panel-stats"

// "My progress" on a set page (signed-in users): owned / total, the bar, the
// Breakdown, and (in one language) the button sharing the list as an image.
// Over every language (`lang` null) copies are summed and there is no image.
export const SetCollectionPanel = ({
  cards,
  owned,
  wanted,
  lang,
  setCode,
  value,
}: {
  cards: CardSummary[]
  owned: Record<string, number>
  wanted: Set<string>
  lang: CardLanguage | null
  setCode: string
  // Euro cents, null while loading.
  value: number | null
}) => {
  const { t } = useTranslation()
  const stats = setCollectionStats(cards, owned, wanted)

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
          {lang ? (
            <div className="ml-auto self-center">
              <ListImageButton
                lang={lang}
                setCode={setCode}
                variant="default"
              />
            </div>
          ) : null}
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
        <SetPanelStats stats={stats} value={value} />
      </div>
    </section>
  )
}
