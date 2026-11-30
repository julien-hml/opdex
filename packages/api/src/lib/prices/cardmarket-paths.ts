import { cardmarketSlug } from "./cardmarket-slug"
import { expansionNames } from "./expansion-names"

type Product = { idProduct: number; name: string; idExpansion: number }

// Each product's Cardmarket page, after "/{locale}/OnePiece/" (the catalog
// Files have no addresses, and "?idProduct=" does not lead to the product):
// - "Products/Singles/{expansion}/{card}", with "-V1", "-V2"… when several
//   Products of the expansion share the card's name (in creation order), for
//   The expansions whose name is known;
// - "Cards/{card}/Versions" otherwise: every version of the card number, to
//   Pick from.
export const cardmarketPaths = (
  products: Product[],
  sealed: Omit<Product, "idProduct">[],
) => {
  const expansions = expansionNames(sealed)
  const sameName = new Map<string, number[]>()

  for (const { idProduct, name, idExpansion } of products) {
    const key = `${idExpansion}:${name}`

    sameName.set(key, [...(sameName.get(key) ?? []), idProduct])
  }

  return new Map(
    products.map(({ idProduct, name, idExpansion }) => {
      const expansion = expansions.get(idExpansion)
      const card = cardmarketSlug(name)

      if (!expansion) {
        return [idProduct, `Cards/${card}/Versions`]
      }

      const versions = (sameName.get(`${idExpansion}:${name}`) ?? []).sort(
        (a, b) => a - b,
      )
      const version =
        versions.length > 1 ? `-V${versions.indexOf(idProduct) + 1}` : ""

      return [
        idProduct,
        `Products/Singles/${cardmarketSlug(expansion)}/${card}${version}`,
      ]
    }),
  )
}
