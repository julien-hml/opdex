import type { CardSummary } from "@opdex/api"
import { useQueryClient } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { type CSSProperties, useState } from "react"
import { cardQuery } from "@/lib/queries/cards"
import { CardTile } from "./card-tile"

type CardGridProps = {
  cards: CardSummary[]
  // The print open in the detail dialog (no tile is named while it is open).
  selected?: string
  // Copies owned per print id (signed-in users).
  quantities?: Record<string, number>
}

// Shared element: the tile image and the detail image carry the same
// `view-transition-name`, so opening a card morphs it into the dialog.
// Only one tile is ever named: the browser lifts every named element above
// the page during a transition, so naming them all paints the whole grid
// over the dialog.
export const cardTransitionName = (printId: string) => `card-${printId}`

export const CardGrid = ({
  cards,
  selected,
  quantities = {},
}: CardGridProps) => {
  const queryClient = useQueryClient()
  // The tile that morphs: the one about to be opened (pointer / focus), or
  // the one the dialog last showed, so closing morphs back into it. Synced
  // during render so stepping through the dialog moves it along.
  const [armed, setArmed] = useState(selected)

  if (selected && selected !== armed) {
    setArmed(selected)
  }

  // Load the detail before the click lands: the view transition then morphs
  // the tile into an image that is already rendered, not an empty dialog.
  const prefetch = (card: CardSummary) => () => {
    if (!selected) {
      setArmed(card.printId)
    }

    void queryClient.prefetchQuery(cardQuery(card.printId, card.language))
  }

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {cards.map((card, index) => (
        <li
          key={card.printId}
          className="card-in"
          style={{ "--i": index % 60 } as CSSProperties}
        >
          <Link
            to="."
            // Generic over the hosting route: every card list route declares a
            // `card` search param (the open detail dialog).
            search={
              ((prev: Record<string, unknown>) => ({
                ...prev,
                card: card.printId,
              })) as never
            }
            resetScroll={false}
            viewTransition
            onPointerEnter={prefetch(card)}
            onPointerDown={prefetch(card)}
            onFocus={prefetch(card)}
            aria-label={`${card.officialId} ${card.name}`}
            className="focus-visible:ring-ring block rounded-[4.5%/3.3%] outline-none focus-visible:ring-2"
          >
            <CardTile
              card={card}
              index={index}
              quantity={quantities[card.printId]}
              // No tile is named while the dialog is open: the detail image
              // holds the name, and stepping to another card must not morph
              // it into a tile behind the dialog.
              transitionName={
                !selected && card.printId === armed
                  ? cardTransitionName(card.printId)
                  : null
              }
            />
          </Link>
        </li>
      ))}
    </ul>
  )
}
