import type { CardSummary } from "@opdex/api"
import { useTranslation } from "react-i18next"
import { CardGrid } from "./card-grid"

// A set page's grid once filtered (or why it is empty).
export const FilteredCardGrid = ({
  cards,
  selected,
  controls,
}: {
  cards: CardSummary[]
  selected?: string
  controls?: boolean
}) => {
  const { t } = useTranslation()

  return cards.length === 0 ? (
    <p
      className="text-muted-foreground py-16 text-center"
      data-testid="cards-empty"
    >
      {t("cards.empty")}
    </p>
  ) : (
    <div className="pt-6">
      <CardGrid cards={cards} selected={selected} controls={controls} />
    </div>
  )
}
