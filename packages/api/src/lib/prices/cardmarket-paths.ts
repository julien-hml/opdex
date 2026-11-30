import { cardmarketSlug } from "./cardmarket-slug"
import { expansionNames } from "./expansion-names"
import { JAPANESE_EXPANSION_SLUGS } from "./japanese-expansion-slugs"

type Product = { idProduct: number; name: string; idExpansion: number }

// Each product's Cardmarket page, after "/{locale}/OnePiece/" (the catalog
// Files have no addresses, and "?idProduct=" does not lead to the product):
// "Products/Singles/{expansion}/{card}", with "-V1", "-V2"… when several
// Products of the expansion share the card's name (in creation order). The
// Expansion's address comes from its name (English and "(Asia Region Legal)"
// Ones) or from the list of Japanese ones; products of other expansions are
// Left out (the link searches the card number).
export const cardmarketPaths = (
  products: Product[],
  sealed: Omit<Product, "idProduct">[],
) => {
  const names = expansionNames(sealed)
  const expansionSlug = (idExpansion: number) => {
    const name = names.get(idExpansion)

    return name
      ? cardmarketSlug(name)
      : JAPANESE_EXPANSION_SLUGS.get(idExpansion)
  }
  const sameName = new Map<string, number[]>()

  for (const { idProduct, name, idExpansion } of products) {
    const key = `${idExpansion}:${name}`

    sameName.set(key, [...(sameName.get(key) ?? []), idProduct])
  }

  return new Map(
    products.flatMap(({ idProduct, name, idExpansion }) => {
      const expansion = expansionSlug(idExpansion)

      if (!expansion) {
        return []
      }

      const versions = (sameName.get(`${idExpansion}:${name}`) ?? []).sort(
        (a, b) => a - b,
      )
      const version =
        versions.length > 1 ? `-V${versions.indexOf(idProduct) + 1}` : ""

      return [
        [
          idProduct,
          `Products/Singles/${expansion}/${cardmarketSlug(name)}${version}`,
        ] as const,
      ]
    }),
  )
}
