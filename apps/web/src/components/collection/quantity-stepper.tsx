import type { CardSummary } from "@opdex/api"
import { useQuery } from "@tanstack/react-query"
import { MinusIcon, PlusIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { quantitiesQuery, useSetQuantity } from "@/lib/queries/collection"
import { cn } from "@/lib/utils"

const stepClass =
  "grid size-7 place-items-center rounded-full transition hover:bg-white/15 active:scale-90 disabled:pointer-events-none disabled:opacity-35"

// "− n +" pill over a grid tile: copies owned of the print, in the language
// Of the tab the grid shows. Disabled until the owned quantities are loaded,
// So a click can never overwrite copies it has not seen.
export const QuantityStepper = ({
  card,
  className,
}: {
  card: CardSummary
  className?: string
}) => {
  const { t } = useTranslation()
  const { data, isSuccess } = useQuery(quantitiesQuery(card.language))
  const quantity = data?.[card.printId] ?? 0
  const change = useSetQuantity({
    printId: card.printId,
    lang: card.language,
  })
  const label = {
    name: card.name,
    language: t(`cardLanguages.${card.language}`),
  }

  return (
    <div
      className={cn(
        "pointer-events-auto flex items-center gap-0.5 rounded-full bg-black/80 p-0.5 text-white shadow-lg ring-1 ring-white/15 backdrop-blur",
        className,
      )}
      data-testid="quantity-stepper"
      data-owned={quantity > 0}
    >
      <button
        type="button"
        disabled={!isSuccess || quantity === 0}
        onClick={() => change(-1)}
        aria-label={t("collection.quickRemove", label)}
        title={t("collection.quickRemove", label)}
        className={stepClass}
        data-testid="quantity-decrement"
      >
        <MinusIcon className="size-3.5" strokeWidth={3} />
      </button>
      <span
        className={cn(
          "min-w-5 text-center text-sm font-black tabular-nums",
          quantity > 0 ? "text-white" : "text-white/55",
        )}
        data-testid="quantity-value"
      >
        {quantity}
      </span>
      <button
        type="button"
        disabled={!isSuccess}
        onClick={() => change(1)}
        aria-label={t("collection.quickAdd", label)}
        title={t("collection.quickAdd", label)}
        className={stepClass}
        data-testid="quantity-increment"
      >
        <PlusIcon className="size-3.5" strokeWidth={3} />
      </button>
    </div>
  )
}
