import type { CardSummary } from "@opdex/api"
import { useQuery } from "@tanstack/react-query"
import { PlusIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { quantitiesQuery, useSetQuantity } from "@/lib/queries/collection"
import { cn } from "@/lib/utils"

// "+" on a grid tile: one more copy of the print, in the language of the tab
// the grid shows. Disabled until the owned quantities are loaded, so a click
// can never overwrite copies it has not seen.
export const QuickAdd = ({
  card,
  className,
}: {
  card: CardSummary
  className?: string
}) => {
  const { t } = useTranslation()
  const { isSuccess } = useQuery(quantitiesQuery(card.language))
  const change = useSetQuantity({
    printId: card.printId,
    lang: card.language,
  })

  return (
    <button
      type="button"
      disabled={!isSuccess}
      onClick={() => change(1)}
      aria-label={t("collection.quickAdd", {
        name: card.name,
        language: t(`cardLanguages.${card.language}`),
      })}
      title={t("collection.quickAdd", {
        name: card.name,
        language: t(`cardLanguages.${card.language}`),
      })}
      className={cn(
        "bg-primary text-primary-foreground pointer-events-auto grid size-7 place-items-center rounded-full shadow-lg ring-2 ring-black/20 transition hover:scale-110 active:scale-95 disabled:opacity-50",
        className,
      )}
      data-testid="quick-add"
    >
      <PlusIcon className="size-4" strokeWidth={3} />
    </button>
  )
}
