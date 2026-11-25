import type { CardDetail } from "@opdex/api"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { MinusIcon, PlusIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { useMe } from "@/hooks/use-me"
import {
  CARD_LANGUAGES,
  CARD_LANGUAGE_CODES,
  type CardLanguage,
} from "@/lib/cards"
import { printQuantitiesQuery, useSetQuantity } from "@/lib/queries/collection"

const STEP_BUTTON =
  "grid size-7 place-items-center rounded-md bg-white/10 transition hover:bg-white/20 disabled:opacity-30"

const QuantityRow = ({
  printId,
  lang,
  quantity,
  ready,
}: {
  printId: string
  lang: CardLanguage
  quantity: number
  // False until the owned quantities are loaded.
  ready: boolean
}) => {
  const { t } = useTranslation()
  const change = useSetQuantity({ printId, lang })

  return (
    <div className="flex items-center gap-2" data-testid={`collection-${lang}`}>
      <span className="w-6 text-xs font-black text-white/70">
        {CARD_LANGUAGE_CODES[lang]}
      </span>
      <button
        type="button"
        className={STEP_BUTTON}
        disabled={!ready || quantity === 0}
        onClick={() => change(-1)}
        aria-label={t("collection.remove")}
      >
        <MinusIcon className="size-3.5" />
      </button>
      <span
        className="w-6 text-center text-lg font-black tabular-nums"
        data-testid={`quantity-${lang}`}
      >
        {quantity}
      </span>
      <button
        type="button"
        className={STEP_BUTTON}
        disabled={!ready}
        onClick={() => change(1)}
        aria-label={t("collection.add")}
      >
        <PlusIcon className="size-3.5" />
      </button>
      {quantity > 1 ? (
        <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-black text-amber-300 uppercase">
          {t("collection.duplicates", { count: quantity - 1 })}
        </span>
      ) : null}
    </div>
  )
}

// "My collection" box of the detail dialog: copies owned per language.
export const CollectionControls = ({ card }: { card: CardDetail }) => {
  const { t } = useTranslation()
  const me = useMe()
  const { data: quantities = {}, isSuccess } = useQuery({
    ...printQuantitiesQuery(card.printId),
    enabled: Boolean(me),
  })

  return (
    <section
      className="rounded-xl border border-white/10 bg-white/5 p-4"
      data-testid="collection-controls"
    >
      <h3 className="mb-3 text-[10px] font-black tracking-[0.18em] text-white/60 uppercase">
        {t("collection.title")}
      </h3>
      {me ? (
        <div className="flex flex-col gap-2">
          {CARD_LANGUAGES.filter((lang) => card.languages.includes(lang)).map(
            (lang) => (
              <QuantityRow
                key={lang}
                printId={card.printId}
                lang={lang}
                quantity={quantities[lang] ?? 0}
                ready={isSuccess}
              />
            ),
          )}
        </div>
      ) : (
        <Link
          to="/sign-in"
          className="text-primary text-sm font-bold hover:underline"
        >
          {t("collection.signInToTrack")}
        </Link>
      )}
    </section>
  )
}
