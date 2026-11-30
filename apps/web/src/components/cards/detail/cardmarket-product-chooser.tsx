import type { CardDetail, CardmarketCandidate } from "@opdex/api"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useCardmarketProduct } from "@/hooks/use-cardmarket-product"
import { usePreferences } from "@/hooks/use-preferences"
import { cardmarketUrl } from "@/lib/cardmarket-url"
import { cardmarketProductsQuery } from "@/lib/queries/admin"
import { CardmarketProductOption } from "./cardmarket-product-option"

// Saves the chosen product, or goes back to the automatic match (when an
// Admin chose one before).
const ChooserActions = ({
  manual,
  onSave,
  onReset,
  pending,
  failed,
}: {
  manual: boolean
  onSave: (() => void) | null
  onReset: () => void
  pending: boolean
  failed: boolean
}) => {
  const { t } = useTranslation()

  return (
    <>
      {failed ? (
        <p className="text-destructive text-xs">{t("price.product.failed")}</p>
      ) : null}
      <DialogFooter>
        {manual ? (
          <Button
            variant="outline"
            disabled={pending}
            onClick={onReset}
            data-testid="cardmarket-product-automatic"
          >
            {t("price.product.automatic")}
          </Button>
        ) : null}
        <Button
          disabled={!onSave || pending}
          onClick={() => onSave?.()}
          data-testid="cardmarket-product-save"
        >
          {pending ? t("price.product.saving") : t("price.product.save")}
        </Button>
      </DialogFooter>
    </>
  )
}

const ProductList = ({
  card,
  products,
  chosen,
  chosenUrl,
  onDone,
}: {
  card: CardDetail
  products: CardmarketCandidate[]
  chosen: number | null
  chosenUrl: string
  onDone: () => void
}) => {
  const { t } = useTranslation()
  const { code, language, price } = card
  const current = price?.cardmarketProductId ?? null
  const [selected, setSelected] = useState(chosen ?? current)
  const [url, setUrl] = useState(chosenUrl)
  const save = useCardmarketProduct(card.printId, language)
  const market = language === "jp" ? "jp" : "en"
  // The language's market first (promo expansions mix both).
  const sorted = [...products].sort(
    (a, b) => Number(b.market === market) - Number(a.market === market),
  )

  return (
    <>
      <ul role="radiogroup" className="grid min-w-0 gap-2">
        {sorted.map((product) => (
          <CardmarketProductOption
            key={product.idProduct}
            product={product}
            code={code}
            language={language}
            selected={product.idProduct === selected}
            current={product.idProduct === current}
            onSelect={() => setSelected(product.idProduct)}
          />
        ))}
      </ul>
      <label className="grid gap-1 text-xs font-bold">
        {t("price.product.link")}
        <Input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://www.cardmarket.com/…"
          data-testid="cardmarket-product-link"
        />
      </label>
      <ChooserActions
        manual={price?.manual ?? false}
        onSave={
          selected === null
            ? null
            : () =>
                save.mutate({ idProduct: selected, url }, { onSuccess: onDone })
        }
        onReset={() => save.mutate(null, { onSuccess: onDone })}
        pending={save.isPending}
        failed={save.isError}
      />
    </>
  )
}

// The chooser's body: Cardmarket's products of the card number, loaded from
// Cardmarket's catalog on open.
export const CardmarketProductChooser = ({
  card,
  onDone,
}: {
  card: CardDetail
  onDone: () => void
}) => {
  const { t } = useTranslation()
  const { locale } = usePreferences()
  const { data, isError } = useQuery(
    cardmarketProductsQuery(card.printId, card.language),
  )

  if (isError) {
    return <p className="text-destructive">{t("price.product.loadFailed")}</p>
  }

  return data ? (
    <ProductList
      card={card}
      products={data.products}
      chosen={data.chosen?.idProduct ?? null}
      // The page the admin gave, as its link.
      chosenUrl={
        data.chosen?.path
          ? cardmarketUrl({ ...card, path: data.chosen.path, locale })
          : ""
      }
      onDone={onDone}
    />
  ) : (
    <p className="text-muted-foreground">{t("price.product.loading")}</p>
  )
}
