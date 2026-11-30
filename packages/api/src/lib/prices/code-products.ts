export type CardmarketProduct = {
  idProduct: number
  name: string
  idExpansion: number
  // "2023-02-22 13:07:44"
  dateAdded?: string
}

export type TrendOf = (idProduct: number) => number | null

// "Shanks (OP01-120)" -> "OP01-120"
export const cardCodeFromProductName = (name: string) =>
  /\(([A-Z0-9]+-\d+)\)/u.exec(name)?.[1] ?? null

// The products of one card code, by expansion: the code's first expansion
// (its original release) first, each one in creation order.
export type CodeProducts = Map<number, CardmarketProduct[]>

export const productsByCode = (products: CardmarketProduct[]) => {
  const groups = new Map<string, CodeProducts>()

  for (const product of [...products].sort(
    (a, b) => a.idProduct - b.idProduct,
  )) {
    const code = cardCodeFromProductName(product.name)

    if (code) {
      const byExpansion: CodeProducts =
        groups.get(code) ?? new Map<number, CardmarketProduct[]>()

      byExpansion.set(product.idExpansion, [
        ...(byExpansion.get(product.idExpansion) ?? []),
        product,
      ])
      groups.set(code, byExpansion)
    }
  }

  return groups
}

// The products of a code in one expansion, in the order of its prints there:
// The base print, when there is one, is the most common so the cheapest; the
// Parallels follow in creation order.
export const orderProducts = (
  products: CardmarketProduct[],
  { withBase, trendOf }: { withBase: boolean; trendOf: TrendOf },
) => {
  if (!withBase) {
    return products
  }

  const price = (product: CardmarketProduct) =>
    trendOf(product.idProduct) ?? Number.POSITIVE_INFINITY
  const base = products.reduce<CardmarketProduct | null>(
    (cheapest, product) =>
      cheapest && price(cheapest) <= price(product) ? cheapest : product,
    null,
  )

  return base ? [base, ...products.filter((product) => product !== base)] : []
}
