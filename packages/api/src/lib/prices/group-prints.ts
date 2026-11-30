import type { CardLanguage } from "../cards/constants"
import { parseOfficialId } from "../import/parse"
import type { PriceMarket } from "./markets"

// A print as one market sells it: in the set that market's languages
// Released it in (English / French copies, or Japanese ones).
export type PrintRef = {
  printId: string
  officialId: string
  market: PriceMarket
  setId: string
  // The first language of the market having it ("fr": a French-only print).
  language?: CardLanguage
}

const REPRINT_OF_BASE = 0.5
const LATER_REPRINTS = 1000

// Where a print stands among its set's prints of a code: the base print or
// The reprint of the base art (_r1, the cheapest product of a reprint set),
// Then the parallels p1, p2…, then the reprints of other arts (_r2…, often
// The manga one). `rank` is a parallel's place among the code's products of
// Its home expansion (p2 is the third); a reprint has none. Other variants
// Are not matched.
const printOrder = (variant: string) => {
  const match = /^([pr]?)(\d*)$/u.exec(variant)
  const number = Number(match?.[2])

  if (variant === "") {
    return { order: 0, rank: 0 }
  }

  if (!match?.[2]) {
    return null
  }

  if (match[1] === "p") {
    return { order: number, rank: number }
  }

  return {
    order: number === 1 ? REPRINT_OF_BASE : LATER_REPRINTS + number,
    rank: null,
  }
}

export type Ranked = PrintRef & {
  code: string
  order: number
  rank: number | null
}

// The matchable prints (base, parallels, reprints) of one market, grouped by
// Set and code, each group in print order.
export const groupPrints = (prints: PrintRef[]) => {
  const groups = new Map<string, Ranked[]>()

  for (const print of prints) {
    const { code, variant } = parseOfficialId(print.officialId)
    const place = printOrder(variant)

    if (place) {
      const key = `${print.setId}:${code}`

      groups.set(key, [
        ...(groups.get(key) ?? []),
        { ...print, code, ...place },
      ])
    }
  }

  return [...groups.values()].map((group) =>
    group.sort((a, b) => a.order - b.order),
  )
}
