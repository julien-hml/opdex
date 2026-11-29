import { ArrowLeftRightIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import type { CardLanguage } from "@/lib/cards"
import { ListImageButton } from "./list-image/list-image-button"

// Dark strip under a set's progress: what the user looks for and can give,
// And the button that turns it into an image (one language only: the image
// Lists the prints of one language).
export const TradeListBanner = ({
  lang,
  setCode,
  wanted,
  duplicates,
}: {
  lang: CardLanguage | null
  setCode: string
  wanted: number
  duplicates: number
}) => {
  const { t } = useTranslation()

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 bg-zinc-950 px-5 py-4 text-white">
      <div className="flex items-center gap-3">
        <ArrowLeftRightIcon className="text-primary size-6 shrink-0" />
        <div>
          <p className="text-lg font-black uppercase italic">
            {t("setPanel.tradeList")}
          </p>
          <p className="text-sm text-white/70" data-testid="trade-summary">
            {t("setPanel.tradeSummary", { wanted, duplicates })}
          </p>
        </div>
      </div>
      {lang ? (
        <ListImageButton lang={lang} setCode={setCode} variant="default" />
      ) : null}
    </div>
  )
}
