import type { CardSummary } from "@opdex/api"
import { RARITY_SHORT, cardImageSrc } from "@/lib/cards"
import { cn } from "@/lib/utils"

type CardTileProps = {
  card: CardSummary
  index: number
  className?: string
}

// Number tag + lazy image, in the official 63x88 ratio.
export const CardTile = ({ card, index, className }: CardTileProps) => (
  <figure
    className={cn(
      "bg-muted relative aspect-[63/88] overflow-hidden rounded-[4.5%/3.3%] shadow-lg shadow-black/25",
      className,
    )}
    data-testid="card-tile"
  >
    <img
      src={cardImageSrc(card)}
      alt={card.name}
      loading={index < 10 ? "eager" : "lazy"}
      decoding="async"
      className="size-full object-cover"
    />
    <figcaption className="absolute top-1.5 left-1.5 flex gap-1">
      <span className="rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-black tracking-wide text-white">
        {card.officialId.replace("_", " ")}
      </span>
      <span className="bg-primary text-primary-foreground rounded px-1.5 py-0.5 text-[10px] font-black">
        {RARITY_SHORT[card.rarity] ?? card.rarity}
      </span>
    </figcaption>
  </figure>
)
