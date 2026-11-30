import type { Locale } from "@/i18n/locales"
import type { CardLanguage } from "@/lib/cards"

// Cardmarket's ids for the languages a copy is printed in.
const CARDMARKET_LANGUAGES: Record<CardLanguage, number> = {
  en: 1,
  fr: 2,
  jp: 7,
}

// The Cardmarket page of the product the price comes from, its offers
// Filtered to copies in the card's language (Cardmarket redirects a product id
// To its page). A card without a price has no product: search its code.
export const cardmarketUrl = ({
  code,
  language,
  productId,
  locale,
}: {
  code: string
  language: CardLanguage
  productId: number | null
  locale: Locale
}) => {
  const base = `https://www.cardmarket.com/${locale}/OnePiece/Products`

  return productId === null
    ? `${base}/Search?searchString=${encodeURIComponent(code)}`
    : `${base}?idProduct=${productId}&language=${CARDMARKET_LANGUAGES[language]}`
}
