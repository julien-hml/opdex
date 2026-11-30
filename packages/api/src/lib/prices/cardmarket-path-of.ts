// A Cardmarket product page's address after "/{locale}/OnePiece/", from its
// Link ("https://www.cardmarket.com/fr/OnePiece/Products/Singles/X/Y?language=7"
// -> "Products/Singles/X/Y"), null when it is not one.
export const cardmarketPathOf = (url: string) =>
  /^https:\/\/www\.cardmarket\.com\/[a-z]{2}\/OnePiece\/(Products\/Singles\/[^/?#]+\/[^/?#]+)/u.exec(
    url.trim(),
  )?.[1] ?? null
