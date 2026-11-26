import type { CardSummary } from "@opdex/api"
import { useQueryClient } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { type CSSProperties, useState } from "react"
import { QuickAdd } from "@/components/collection/quick-add"
import { useMe } from "@/hooks/use-me"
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

const OwnedBadge = ({ quantity }: { quantity: number }) =>
  quantity > 0 ? (
    <span
      className="rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-black text-white shadow"
      data-testid="owned-badge"
    >
      ×{quantity}
    </span>
  ) : null

export const CardGrid = ({
  cards,
  selected,
  quantities = {},
}: CardGridProps) => {
  const queryClient = useQueryClient()
  const me = useMe()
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
          className="card-in group relative"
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
          {/* Outside the link: a button inside <a> is invalid and would open
              the dialog. The "+" shows on hover / focus, always on touch. */}
          <div className="pointer-events-none absolute right-1.5 bottom-1.5 z-10 flex items-center gap-1">
            <OwnedBadge quantity={quantities[card.printId] ?? 0} />
            {me ? (
              <QuickAdd
                card={card}
                className="opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
              />
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  )
}
