import type { CardSummary } from "@opdex/api"
import { useQuery } from "@tanstack/react-query"
import { HeartIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { useToggleWanted, wantedQuery } from "@/lib/queries/collection"
import { cn } from "@/lib/utils"

// Heart over a grid tile: adds the print (in the tab's language) to the
// Wanted list, or takes it out. Disabled until the wanted list is loaded:
// The toggle flips what the cache holds, so a click before that would add
// A card that is already wanted instead of removing it.
export const WantedToggle = ({
  card,
  wanted,
  className,
}: {
  card: CardSummary
  wanted: boolean
  className?: string
}) => {
  const { t } = useTranslation()
  const { isSuccess } = useQuery(wantedQuery(card.language))
  const toggle = useToggleWanted({
    printId: card.printId,
    lang: card.language,
  })
  const label = t(wanted ? "wanted.remove" : "wanted.add", {
    name: card.name,
  })

  return (
    <button
      type="button"
      disabled={!isSuccess}
      onClick={toggle}
      aria-pressed={wanted}
      aria-label={label}
      title={label}
      className={cn(
        "pointer-events-auto grid size-7 place-items-center rounded-full bg-black/70 text-white shadow-lg ring-1 ring-white/15 backdrop-blur transition hover:scale-110 active:scale-95 disabled:opacity-50",
        wanted && "bg-rose-500 opacity-100",
        className,
      )}
      data-testid="wanted-toggle"
    >
      <HeartIcon
        className="size-3.5"
        strokeWidth={2.5}
        fill={wanted ? "currentColor" : "none"}
      />
    </button>
  )
}
