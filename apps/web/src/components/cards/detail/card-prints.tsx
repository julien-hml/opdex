import type { CardDetail } from "@opdex/api"
import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { cardImageSrc } from "@/lib/cards"
import { cn } from "@/lib/utils"

// Thumbnails of the other prints of the card (parallels, reprints).
export const CardPrints = ({ card }: { card: CardDetail }) => {
  const { t } = useTranslation()

  if (card.prints.length < 2) {
    return null
  }

  return (
    <section>
      <h3 className="mb-2 text-[10px] font-black tracking-[0.18em] text-white/60 uppercase">
        {t("detail.prints")}
      </h3>
      <div className="flex flex-wrap gap-2">
        {card.prints.map((print) => (
          <Link
            key={print.printId}
            to="."
            search={
              ((prev: Record<string, unknown>) => ({
                ...prev,
                card: print.printId,
              })) as never
            }
            resetScroll={false}
            title={print.officialId}
            className={cn(
              "w-14 overflow-hidden rounded-[4.5%/3.3%] ring-2 transition",
              print.printId === card.printId
                ? "ring-primary"
                : "opacity-70 ring-transparent hover:opacity-100",
            )}
          >
            {print.localization ? (
              <img
                src={cardImageSrc(print.localization)}
                alt={print.officialId}
                loading="lazy"
              />
            ) : (
              <span className="grid aspect-[63/88] place-items-center bg-white/10 p-0.5 text-center text-[8px] leading-tight font-bold break-all">
                {print.officialId.replace("_", " ")}
              </span>
            )}
          </Link>
        ))}
      </div>
    </section>
  )
}
