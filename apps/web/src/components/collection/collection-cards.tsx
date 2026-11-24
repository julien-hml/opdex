import { useSuspenseQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import type { CardLanguage } from "@/lib/cards"
import { collectionCardsQuery } from "@/lib/queries/collection"
import { CardGrid } from "../cards/card-grid"
import { CardDetailDialog } from "../cards/detail/card-detail-dialog"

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

export const CollectionCards = ({
  lang,
  view,
  card,
}: {
  lang: CardLanguage
  view: "cards" | "duplicates"
  card?: string
}) => {
  const { t } = useTranslation()
  const { data: cards } = useSuspenseQuery(
    collectionCardsQuery(lang, view === "duplicates"),
  )
  // Duplicates show the spare copies (tradeable), the binder the copies owned.
  const quantities = Object.fromEntries(
    cards.map((c) => [
      c.printId,
      view === "duplicates" ? c.quantity - 1 : c.quantity,
    ]),
  )

  return cards.length === 0 ? (
    <p
      className="text-muted-foreground py-16 text-center"
      data-testid="collection-empty"
    >
      {t(`collection.empty.${view}`)}
    </p>
  ) : (
    <>
      <CardGrid cards={cards} selected={card} quantities={quantities} />
      <CardDetailDialog
        printId={card}
        language={lang}
        ids={cards.map((c) => c.printId)}
      />
    </>
  )
}
