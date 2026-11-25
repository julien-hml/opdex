import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

// Phones: at the bottom, in thumb reach. Larger screens: on the sides.
const ARROW =
  "fixed bottom-3 z-50 rounded-xl border border-white/15 bg-black/40 p-3 text-white backdrop-blur transition hover:bg-white/15 disabled:opacity-20 md:top-1/2 md:bottom-auto md:-translate-y-1/2 md:bg-white/5 md:backdrop-blur-none"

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
      <p
        className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-black/40 px-3 py-1.5 text-xs font-black tracking-widest text-white/60 tabular-nums backdrop-blur md:bg-transparent md:p-0 md:backdrop-blur-none"
        data-testid="card-detail-position"
      >
        {String(index + 1).padStart(2, "0")} — {total}
      </p>
    </>
  )
}
