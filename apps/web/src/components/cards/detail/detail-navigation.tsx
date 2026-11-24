import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

const ARROW =
  "fixed top-1/2 z-50 hidden -translate-y-1/2 rounded-xl border border-white/15 bg-white/5 p-3 text-white transition hover:bg-white/15 disabled:opacity-20 md:block"

type DetailNavigationProps = {
  index: number
  total: number
  onStep: (offset: number) => void
}

// Previous / next arrows and the "03 — 128" position counter.
export const DetailNavigation = ({
  index,
  total,
  onStep,
}: DetailNavigationProps) => {
  const { t } = useTranslation()

  if (index < 0) {
    return null
  }

  return (
    <>
      <button
        type="button"
        className={`${ARROW} left-4`}
        disabled={index === 0}
        onClick={() => onStep(-1)}
        aria-label={t("detail.previous")}
      >
        <ChevronLeftIcon className="size-6" />
      </button>
      <button
        type="button"
        className={`${ARROW} right-4`}
        disabled={index >= total - 1}
        onClick={() => onStep(1)}
        aria-label={t("detail.next")}
        data-testid="card-detail-next"
      >
        <ChevronRightIcon className="size-6" />
      </button>
      <p className="fixed bottom-4 left-1/2 -translate-x-1/2 text-xs font-black tracking-widest text-white/60 tabular-nums">
        {String(index + 1).padStart(2, "0")} — {total}
      </p>
    </>
  )
}
