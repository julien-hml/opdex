import { CARD_SORTS } from "@opdex/api/constants"
import { useSuspenseQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import type { CardLanguage } from "@/lib/cards"
import { type CardFilterValues, filterCards } from "@/lib/filter-cards"
import {
  type CollectionView,
  collectionCardsQuery,
} from "@/lib/queries/collection"
import { type ListSort, sortCards } from "@/lib/sort-cards"
import { CardFilters } from "../cards/card-filters"
import { CardGrid } from "../cards/card-grid"
import { CardDetailDialog } from "../cards/detail/card-detail-dialog"
import { GroupedCardGrid } from "../cards/grouped-card-grid"

// The collection adds the copies owned to the list orders.
const COLLECTION_SORTS: readonly ListSort[] = [...CARD_SORTS, "copies"]

export const Stat = ({
  label,
  value,
  testId,
}: {
  label: string
  value: number | string
  testId: string
}) => (
  <div className="bg-card rounded-xl border px-4 py-3">
    <p className="text-muted-foreground text-[10px] font-black tracking-[0.18em] uppercase">
      {label}
    </p>
    <p className="text-3xl font-black italic tabular-nums" data-testid={testId}>
      {value}
    </p>
  </div>
)

// A card view of the collection (owned, duplicates or wanted), filtered and
// Grouped by set.
export const CollectionCards = ({
  lang,
  view,
  filters,
  onFiltersChange,
  card,
}: {
  lang: CardLanguage
  view: CollectionView
  filters: CardFilterValues
  onFiltersChange: (patch: Record<string, string | null>) => void
  card?: string
}) => {
  const { t } = useTranslation()
  const { data } = useSuspenseQuery(collectionCardsQuery(lang, view))
  const cards = sortCards(filterCards(data, filters), filters.sort)
  // Sorted by anything but the number: one grid, not one per set.
  const Grid =
    !filters.sort || filters.sort === "number" ? GroupedCardGrid : CardGrid
  // Duplicates show the spare copies (tradeable).
  const spares =
    view === "duplicates"
      ? Object.fromEntries(cards.map((c) => [c.printId, c.quantity - 1]))
      : {}

  if (data.length === 0) {
    return (
      <p
        className="text-muted-foreground py-16 text-center"
        data-testid="collection-empty"
      >
        {t(`collection.empty.${view}`)}
      </p>
    )
  }

  return (
    <>
      <div className="pb-6">
        <CardFilters
          search={filters}
          onChange={onFiltersChange}
          setCodes={[...new Set(data.map((c) => c.setCode))]}
          sorts={COLLECTION_SORTS}
        />
      </div>
      {cards.length === 0 ? (
        <p
          className="text-muted-foreground py-16 text-center"
          data-testid="cards-empty"
        >
          {t("cards.empty")}
        </p>
      ) : (
        <Grid cards={cards} selected={card} spares={spares} />
      )}
      <CardDetailDialog
        printId={card}
        language={lang}
        ids={cards.map((c) => c.printId)}
      />
    </>
  )
}
