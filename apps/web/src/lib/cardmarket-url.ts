import type { Locale } from "@/i18n/locales"
import type { CardLanguage } from "@/lib/cards"

// Cardmarket's ids for the languages a copy is printed in.
const CARDMARKET_LANGUAGES: Record<CardLanguage, number> = {
  en: 1,
  fr: 2,
  jp: 7,
}

// The Cardmarket page of the product the price comes from (`path`, after
// "/OnePiece/": the product itself, or the versions of its card number when
// Its expansion's address is unknown), its offers filtered to copies in the
// Card's language. A card without a price has no product: search its code.
export const cardmarketUrl = ({
  code,
  language,
  path,
  locale,
}: {
  code: string
  language: CardLanguage
  path: string | null
  locale: Locale
}) => {
  const base = `https://www.cardmarket.com/${locale}/OnePiece`

  return path === null
    ? `${base}/Products/Search?searchString=${encodeURIComponent(code)}`
    : `${base}/${path}?language=${CARDMARKET_LANGUAGES[language]}`
}
