import type { CardSummary } from "@opdex/api"
import { RARITY_SHORT, cardImageSrc } from "@/lib/cards"
import { isFoil } from "@/lib/tilt"
import { HoloCard } from "./holo-card"

type CardTileProps = {
  card: CardSummary
  index: number
  transitionName?: string | null
  // Copies owned in the displayed language (signed-in users).
  quantity?: number
}

// Number + rarity tags over the image, in the official 63x88 ratio.
export const CardTile = ({
  card,
  index,
  transitionName,
  quantity = 0,
}: CardTileProps) => (
  <HoloCard
    foil={isFoil(card)}
    className="bg-muted aspect-[63/88] shadow-lg shadow-black/30 transition-shadow hover:shadow-2xl"
    data-testid="card-tile"
  >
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
    {quantity > 0 ? (
      <span
        className="absolute right-1.5 bottom-1.5 z-3 rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-black text-white shadow"
        data-testid="owned-badge"
      >
        ×{quantity}
      </span>
    ) : null}
  </HoloCard>
)
