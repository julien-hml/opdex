type SealedProduct = { name: string; idExpansion: number }

const ASIA = "(Asia Region Legal)"

// The set name of an expansion's sealed products: its starter deck ("Starter
// Deck: Egghead", not its "Bonus Pack Booster"), else the name most of its
// Boosters start with ("The Time of Battle Booster Box").
const setName = (names: string[]) => {
  const starters = names
    .filter((name) => name.startsWith("Starter Deck"))
    .sort((a, b) => a.length - b.length)

  if (starters[0]) {
    return starters[0]
  }

  const counts = new Map<string, number>()

  for (const name of names) {
    const prefix = /^(.+?) Booster\b/u.exec(name)?.[1]

    if (prefix) {
      counts.set(prefix, (counts.get(prefix) ?? 0) + 1)
    }
  }

  return [...counts].sort((a, b) => b[1] - a[1]).at(0)?.[0] ?? null
}

// One expansion's name from its sealed products, null when unsure.
const expansionName = (products: string[]) => {
  if (products.some((name) => name.includes("(Non-English)"))) {
    return null
  }

  const bare = products.map((name) => name.replace(ASIA, "").trim())
  const base = setName(bare)

  if (base === null) {
    return null
  }

  const shared = bare.filter((name) =>
    name.toLowerCase().includes(base.toLowerCase()),
  )

  if (shared.length * 2 < bare.length) {
    return null
  }

  return products.some((name) => name.includes(ASIA)) ? `${base} ${ASIA}` : base
}

// Cardmarket expansion names, read from their sealed products (the catalog
// Files have no expansion names): "The Time of Battle" or "The Time of Battle
// (Asia Region Legal)". Only the names that are sure to match the expansion's
// Page address; left out:
// - Japanese "(Non-English)" expansions: their addresses keep older names
//   ("Bonds-of-Master-and-Disciple-Non-English", "Romance-Dawn-Japanese"), see
//   JAPANESE_EXPANSION_SLUGS.
// - Expansions whose sealed products do not mostly share one set name (promos)
//   Or reuse an older expansion's name ("Romance Dawn (Pre-Errata)" boxes).
export const expansionNames = (sealed: SealedProduct[]) => {
  const byExpansion = new Map<number, string[]>()

  for (const { name, idExpansion } of sealed) {
    byExpansion.set(idExpansion, [
      ...(byExpansion.get(idExpansion) ?? []),
      name,
    ])
  }

  const names = new Map<number, string>()
  const taken = new Set<string>()

  for (const [idExpansion, products] of [...byExpansion].sort(
    (a, b) => a[0] - b[0],
  )) {
    const name = expansionName(products)

    if (name && !taken.has(name)) {
      names.set(idExpansion, name)
    }

    if (name) {
      taken.add(name)
    }
  }

  return names
}
