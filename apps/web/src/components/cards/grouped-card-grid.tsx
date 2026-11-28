import type { CollectionCard } from "@opdex/api"
import { useSuspenseQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { usePreferences } from "@/hooks/use-preferences"
import { pickSetName } from "@/lib/cards"
import { setsQuery } from "@/lib/queries/sets"
import { CardGrid } from "./card-grid"

// Consecutive cards of the same set (the API sends them set by set).
const groupBySet = (cards: CollectionCard[]) =>
  cards.reduce<{ code: string; cards: CollectionCard[] }[]>((groups, card) => {
    const last = groups.at(-1)

    if (last?.code === card.setCode) {
      last.cards.push(card)
    } else {
      groups.push({ code: card.setCode, cards: [card] })
    }

    return groups
  }, [])

// Collection cards, one titled grid per set.
export const GroupedCardGrid = ({
  cards,
  selected,
  spares,
}: {
  cards: CollectionCard[]
  selected?: string
  spares?: Record<string, number>
}) => {
  const { t } = useTranslation()
  const { locale } = usePreferences()
  const { data: sets } = useSuspenseQuery(setsQuery)

  return (
    <div className="flex flex-col gap-10">
      {groupBySet(cards).map((group) => (
        <section
          key={group.code}
          aria-labelledby={`set-${group.code}`}
          data-testid="set-group"
        >
          <h2
            id={`set-${group.code}`}
            className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1"
          >
            <span className="font-heading text-2xl font-black uppercase italic">
              {group.code}
            </span>
            <span className="text-muted-foreground text-sm font-semibold">
              {pickSetName(
                sets.find((set) => set.code === group.code)?.names ?? {},
                locale,
              )}
            </span>
            <span className="text-muted-foreground ml-auto text-xs font-bold">
              {t("sets.cardCount", { count: group.cards.length })}
            </span>
          </h2>
          <CardGrid cards={group.cards} selected={selected} spares={spares} />
        </section>
      ))}
    </div>
  )
}
