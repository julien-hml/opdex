import type { Locale } from "@/i18n/locales"
import type { CardLanguage } from "@/lib/cards"

// Cardmarket's ids for the languages a copy is printed in.
const CARDMARKET_LANGUAGES: Record<CardLanguage, number> = {
  en: 1,
  fr: 2,
  jp: 7,
}

// The Cardmarket page of the product the price comes from (`path`, after
// "/OnePiece/"), its offers filtered to copies in the card's language. Without
// A path (no price, or an expansion whose address is unknown): search the code.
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
