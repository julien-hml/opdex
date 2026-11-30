import type { CardmarketCandidate } from "@opdex/api"
import { ExternalLinkIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { usePreferences } from "@/hooks/use-preferences"
import { cardmarketUrl } from "@/lib/cardmarket-url"
import type { CardLanguage } from "@/lib/cards"
import { formatEuros } from "@/lib/money"
import { cn } from "@/lib/utils"

// One Cardmarket product in the chooser: its expansion (or its id, for
// Promos whose address is unknown), market, date added and trend price, with
// A link to its page when known.
export const CardmarketProductOption = ({
  product,
  code,
  language,
  selected,
  current,
  onSelect,
}: {
  product: CardmarketCandidate
  code: string
  language: CardLanguage
  selected: boolean
  current: boolean
  onSelect: () => void
}) => {
  const { t } = useTranslation()
  const { locale } = usePreferences()

  return (
    <li className="flex min-w-0 items-center gap-2">
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className={cn(
          "hover:bg-muted flex min-w-0 flex-1 items-center gap-3 rounded-lg border px-3 py-2 text-left",
          selected && "border-primary bg-muted",
        )}
        data-testid={`cardmarket-product-${product.idProduct}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">
            {product.expansion ??
              t("price.product.expansion", { id: product.idExpansion })}
          </span>
          <span className="text-muted-foreground block text-xs">
            {[
              product.market.toUpperCase(),
              product.dateAdded &&
                t("price.product.added", {
                  date: new Date(product.dateAdded).toLocaleDateString(locale),
                }),
              `#${product.idProduct}`,
              current ? t("price.product.current") : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </span>
        <span className="font-bold tabular-nums">
          {formatEuros(product.trend, locale)}
        </span>
      </button>
      {product.path ? (
        <a
          href={cardmarketUrl({ code, language, path: product.path, locale })}
          target="_blank"
          rel="noreferrer"
          className="text-muted-foreground hover:text-foreground p-1"
          aria-label={t("price.product.open")}
          title={t("price.product.open")}
        >
          <ExternalLinkIcon className="size-4" />
        </a>
      ) : null}
    </li>
  )
}
