import {
  LIST_IMAGE_SECTIONS,
  type ListImageBlock,
  type ListImageCard,
  type ListImageGroup,
  type ListImageSection,
} from "./types"

export type SourceCard = {
  printId: string
  officialId: string
  setCode: string
  quantity: number
  imageSrc: string
}

type BuildBlocks = {
  sections: ListImageSection[]
  // One set (labels without the set prefix), or null for every set (grouped,
  // With the set code above each group).
  setCode: string | null
  cards: Record<ListImageSection, SourceCard[]>
  titles: Record<ListImageSection, string>
  counts: Record<ListImageSection, (count: number) => string>
}

// "OP09-019_p1" -> "019 P1" in its set, "OP09-019 P1" across sets.
export const cardLabel = (officialId: string, withSet: boolean) => {
  const label = withSet ? officialId : officialId.replace(/^[^-]+-/u, "")

  return label.replace("_", " ").toUpperCase()
}

const badgeOf = (section: ListImageSection, quantity: number) => {
  const copies = section === "duplicates" ? quantity - 1 : quantity

  return section !== "wanted" && copies > 1 ? `×${copies}` : null
}

const groupsOf = (
  cards: ListImageCard[],
  sources: SourceCard[],
  allSets: boolean,
) => {
  if (!allSets) {
    return [{ title: null, cards }]
  }

  return sources.reduce<ListImageGroup[]>((groups, source, index) => {
    const last = groups.at(-1)

    if (last?.title === source.setCode) {
      last.cards.push(cards[index])
    } else {
      groups.push({ title: source.setCode, cards: [cards[index]] })
    }

    return groups
  }, [])
}

// Blocks of the image in a fixed order (wanted, duplicates, collection), only
// For the chosen sections.
export const buildListImageBlocks = ({
  sections,
  setCode,
  cards,
  titles,
  counts,
}: BuildBlocks): ListImageBlock[] =>
  LIST_IMAGE_SECTIONS.filter((section) => sections.includes(section)).map(
    (section) => {
      const sources = cards[section].filter(
        (card) => setCode === null || card.setCode === setCode,
      )
      const imageCards = sources.map((card) => ({
        printId: card.printId,
        imageSrc: card.imageSrc,
        label: cardLabel(card.officialId, setCode === null),
        badge: badgeOf(section, card.quantity),
      }))
      const total =
        section === "duplicates"
          ? sources.reduce((acc, card) => acc + card.quantity - 1, 0)
          : sources.length

      return {
        section,
        title: titles[section],
        count: counts[section](total),
        groups: groupsOf(imageCards, sources, setCode === null),
      }
    },
  )
