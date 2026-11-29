import type { CardSummary } from "@opdex/api"
import { QuantityStepper } from "@/components/collection/quantity-stepper"
import { WantedToggle } from "@/components/collection/wanted-toggle"

export const SpareBadge = ({ count }: { count: number }) =>
  count > 0 ? (
    <span
      className="rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-black text-white shadow"
      data-testid="spare-badge"
    >
      ×{count}
    </span>
  ) : null

// Shown on hover / keyboard focus, always on touch screens.
const ON_HOVER =
  "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"

// Inside the tilting card, lifted off its surface: they tilt with it and
// Float a little above the image.
const LAYER = "pointer-events-none absolute z-10 [transform:translateZ(24px)]"

// Spare copies badge alone (signed out), at the heart's place.
export const TileBadge = ({ spare }: { spare: number }) => (
  <div className={`${LAYER} top-1.5 right-1.5`}>
    <SpareBadge count={spare} />
  </div>
)

// Signed-in controls of a tile: wanted heart (top right) and the copies
// Stepper (bottom), kept visible once the card is wanted / owned.
export const TileControls = ({
  card,
  owned,
  wanted,
  spare,
}: {
  card: CardSummary
  owned: boolean
  wanted: boolean
  spare: number
}) => (
  <>
    <div className={`${LAYER} top-1.5 right-1.5 flex items-center gap-1`}>
      <SpareBadge count={spare} />
      <WantedToggle
        card={card}
        wanted={wanted}
        className={wanted ? "" : ON_HOVER}
      />
    </div>
    <div className={`${LAYER} inset-x-0 bottom-2 flex justify-center`}>
      <QuantityStepper card={card} className={owned ? "" : ON_HOVER} />
    </div>
  </>
)
