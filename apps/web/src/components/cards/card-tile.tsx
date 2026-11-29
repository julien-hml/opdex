import type { CardSummary } from "@opdex/api"
import type { ReactNode } from "react"
import { RARITY_SHORT, cardImageSrc } from "@/lib/cards"
import { isFoil } from "@/lib/tilt"
import { HoloCard } from "./holo-card"

// The tilting frame of a grid tile, in the official 63x88 ratio. Everything
// Inside moves with the card: its face and the controls laid over it.
export const CardTile = ({
  card,
  children,
}: {
  card: CardSummary
  children: ReactNode
}) => (
  <HoloCard
    foil={isFoil(card)}
    className="bg-muted aspect-[63/88] shadow-lg shadow-black/30 transition-shadow hover:shadow-2xl"
  >
    {children}
  </HoloCard>
)

type CardFaceProps = {
  card: CardSummary
  index: number
  transitionName?: string | null
}

// Image + number and rarity tags.
export const CardFace = ({ card, index, transitionName }: CardFaceProps) => (
  <>
    <img
      src={cardImageSrc(card)}
      alt={card.name}
      loading={index < 10 ? "eager" : "lazy"}
      decoding="async"
      className="size-full rounded-[inherit] object-cover"
      style={transitionName ? { viewTransitionName: transitionName } : {}}
    />
    <span className="absolute top-1.5 left-1.5 z-3 flex gap-1">
      <span className="rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-black tracking-wide text-white">
        {card.officialId.replace("_", " ")}
      </span>
      <span className="bg-primary text-primary-foreground rounded px-1.5 py-0.5 text-[10px] font-black">
        {RARITY_SHORT[card.rarity] ?? card.rarity}
      </span>
    </span>
  </>
)
