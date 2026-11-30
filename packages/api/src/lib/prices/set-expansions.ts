import { parseOfficialId } from "../import/parse"

type SetPrint = { officialId: string; setId: string }

// Each set -> the Cardmarket expansion holding the most of its card numbers
// (one market at a time). Cardmarket sells a reprint in the expansion it was
// Reprinted in ("Heroines Edition Vol.2" for EB-05's OP01-016_p10), so a print
// Is looked up in its own set's expansion, not in the card's first one.
export const setExpansions = (
  prints: SetPrint[],
  expansionsOfCode: Map<string, Set<number>>,
) => {
  const codesOfSet = new Map<string, Set<string>>()

  for (const print of prints) {
    const codes = codesOfSet.get(print.setId) ?? new Set<string>()

    codes.add(parseOfficialId(print.officialId).code)
    codesOfSet.set(print.setId, codes)
  }

  const expansions = new Map<string, number>()

  for (const [setId, codes] of codesOfSet) {
    const votes = new Map<number, number>()

    for (const code of codes) {
      for (const expansion of expansionsOfCode.get(code) ?? []) {
        votes.set(expansion, (votes.get(expansion) ?? 0) + 1)
      }
    }

    // Most codes first, then the oldest expansion (the original release
    // Rather than a later regional one).
    const best = [...votes.entries()]
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .at(0)

    if (best) {
      expansions.set(setId, best[0])
    }
  }

  return expansions
}
