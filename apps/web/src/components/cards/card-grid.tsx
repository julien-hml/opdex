import type { CardSummary } from "@opdex/api"
import { useQueryClient } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { type CSSProperties, useState } from "react"
import { useMe } from "@/hooks/use-me"
import { useOwnedQuantities } from "@/hooks/use-owned"
import { useWantedIds } from "@/hooks/use-wanted"
import type { CardLanguage } from "@/lib/cards"
import { cardQuery } from "@/lib/queries/cards"
import { CardFace, CardTile } from "./card-tile"
import { TileBadge, TileControls } from "./tile-controls"

type CardGridProps = {
  cards: CardSummary[]
  // The print open in the detail dialog (no tile is named while it is open).
  selected?: string
  // Spare copies per print id, shown as a "×n" badge (the duplicates view).
  spares?: Record<string, number>
  // Heart and stepper on the tiles (signed in). Off for tiles of several
  // Languages: they act on one.
  controls?: boolean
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
  spares = {},
  controls = true,
}: CardGridProps) => {
  const queryClient = useQueryClient()
  const me = useMe()
  // A grid shows one language (the tab): its owned copies and wanted prints.
  const lang: CardLanguage = cards[0]?.language ?? "en"
  const owned = useOwnedQuantities(lang)
  const wanted = useWantedIds(lang)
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
          <CardTile card={card}>
            <Link
              to="."
              // Generic over the hosting route: every card list route declares
              // A `card` search param (the open detail dialog).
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
              className="focus-visible:ring-ring block size-full rounded-[inherit] outline-none focus-visible:ring-2"
              data-testid="card-tile"
            >
              <CardFace
                card={card}
                index={index}
                // No tile is named while the dialog is open: the detail image
                // Holds the name, and stepping to another card must not morph
                // It into a tile behind the dialog.
                transitionName={
                  !selected && card.printId === armed
                    ? cardTransitionName(card.printId)
                    : null
                }
              />
            </Link>
            {/* Outside the link: a button inside <a> is invalid and would
                Open the dialog. Inside the card: they tilt with it. */}
            {me && controls ? (
              <TileControls
                card={card}
                owned={(owned[card.printId] ?? 0) > 0}
                wanted={wanted.has(card.printId)}
                spare={spares[card.printId] ?? 0}
              />
            ) : (
              <TileBadge spare={spares[card.printId] ?? 0} />
            )}
          </CardTile>
        </li>
      ))}
    </ul>
  )
}
