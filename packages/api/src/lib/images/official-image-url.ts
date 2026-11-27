import type { CardLanguage } from "../cards/constants"

// Official card list hosts per language.
const HOSTS: Record<CardLanguage, string> = {
  en: "en.onepiece-cardgame.com",
  jp: "www.onepiece-cardgame.com",
  fr: "fr.onepiece-cardgame.com",
}

// `?v=` is ignored by the official site; bump it to drop the Worker's edge
// Cache of upstream responses (there is no purge on workers.dev).
export const officialImageUrl = (language: CardLanguage, file: string) =>
  `https://${HOSTS[language]}/images/cardlist/card/${file}?v=2`
