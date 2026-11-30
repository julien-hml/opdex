import type { CardDetail } from "@opdex/api"
import { ExternalLinkIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { useMe } from "@/hooks/use-me"
import { usePreferences } from "@/hooks/use-preferences"
import { cardmarketUrl } from "@/lib/cardmarket-url"
import { formatEuros } from "@/lib/money"
import { CardmarketProductButton } from "./cardmarket-product-button"
import { RefreshPriceButton } from "./refresh-price-button"

const Average = ({ label, value }: { label: string; value: string }) => (
  <div>
    <dt className="text-[10px] font-black tracking-[0.18em] text-white/60 uppercase">
      {label}
    </dt>
    <dd className="text-sm font-bold tabular-nums">{value}</dd>
  </div>
)

// Cardmarket price guide of the print in the market of the shown language
// (Japanese expansion for jp, English expansion for en and fr).
export const CardPrice = ({ card }: { card: CardDetail }) => {
  const { t } = useTranslation()
  const { locale } = usePreferences()
  const me = useMe()
  const { price } = card
  const euros = (cents: number | null) => formatEuros(cents, locale)

  return (
    <section
      className="rounded-xl border border-white/10 bg-white/5 p-4"
      data-testid="card-price"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-[10px] font-black tracking-[0.18em] text-white/60 uppercase">
          {t("price.title")}
        </h3>
        <div className="flex items-center gap-1">
          {me?.isAdmin ? (
            <>
              <CardmarketProductButton card={card} />
              <RefreshPriceButton printId={card.printId} />
            </>
          ) : null}
          <a
            href={cardmarketUrl({
              code: card.code,
              language: card.language,
              path: price?.cardmarketPath ?? null,
              locale,
            })}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs font-bold text-white/70 hover:text-white"
          >
            Cardmarket
            <ExternalLinkIcon className="size-3" />
          </a>
        </div>
      </div>
      {price ? (
        <>
          <p
            className="text-4xl font-black italic tabular-nums"
            data-testid="price-trend"
          >
            {euros(price.trend)}
          </p>
          <p className="mb-3 text-xs text-white/60">
            {t("price.trend")} ·{" "}
            {t("price.updated", {
              date: new Date(price.pricedAt).toLocaleDateString(locale),
            })}
            {price.manual ? ` · ${t("price.manual")}` : null}
          </p>
          <dl className="grid grid-cols-3 gap-2">
            <Average label={t("price.low")} value={euros(price.low)} />
            <Average label={t("price.avg7")} value={euros(price.avg7)} />
            <Average label={t("price.avg30")} value={euros(price.avg30)} />
          </dl>
        </>
      ) : (
        <p className="text-sm text-white/60" data-testid="price-missing">
          {t("price.missing")}
        </p>
      )}
    </section>
  )
}
