import type { CardLanguage } from "@/lib/cards"

// Official images go through the API image proxy (edge-cached, mirrored in
// R2): "https://fr.onepiece-cardgame.com/…/card/OP09-001.png?v"
// -> "<api>/api/images/fr/OP09-001.png"
export const cardImageUrl = (
  apiUrl: string,
  card: { imageUrl: string; language: CardLanguage },
) => {
  const file = new URL(card.imageUrl).pathname.split("/").pop() ?? ""

  return `${apiUrl}/api/images/${card.language}/${file}`
}
