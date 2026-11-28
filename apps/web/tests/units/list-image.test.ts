import { describe, expect, it } from "vitest"
import {
  type SourceCard,
  buildListImageBlocks,
  cardLabel,
} from "@/lib/list-image/content"
import { MAX_HEIGHT, layoutListImage } from "@/lib/list-image/layout"
import type { ListImageContent, ListImageSection } from "@/lib/list-image/types"

const source = (officialId: string, quantity: number): SourceCard => ({
  printId: officialId,
  officialId,
  setCode: officialId.startsWith("ST01") ? "ST-01" : "OP-09",
  quantity,
  imageSrc: `/api/images/en/${officialId}.png`,
})

const build = (
  setCode: string | null,
  sections: ListImageSection[] = ["wanted", "duplicates", "collection"],
) =>
  buildListImageBlocks({
    sections,
    setCode,
    cards: {
      wanted: [source("OP09-019", 0), source("ST01-004", 0)],
      duplicates: [source("OP09-017", 3), source("OP09-036", 2)],
      collection: [
        source("OP09-017", 3),
        source("OP09-036", 2),
        source("OP09-040", 1),
      ],
    },
    titles: {
      wanted: "Wanted",
      duplicates: "Duplicates",
      collection: "Collection",
    },
    counts: {
      wanted: (n) => `${n} cards`,
      duplicates: (n) => `${n} duplicates`,
      collection: (n) => `${n} cards`,
    },
  })

describe("cardLabel", () => {
  it("drops the set prefix inside a set, keeps it across sets", () => {
    expect(cardLabel("OP09-019", false)).toBe("019")
    expect(cardLabel("OP09-019_p1", false)).toBe("019 P1")
    expect(cardLabel("OP09-019_p1", true)).toBe("OP09-019 P1")
  })
})

describe("buildListImageBlocks", () => {
  it("keeps one set, counts spare copies and badges them", () => {
    const [wanted, duplicates, collection] = build("OP-09")

    expect(wanted.groups).toEqual([
      {
        title: null,
        cards: [expect.objectContaining({ label: "019", badge: null })],
      },
    ])
    expect(duplicates.count).toBe("3 duplicates")
    expect(duplicates.groups[0].cards.map((c) => c.badge)).toEqual(["×2", null])
    expect(collection.groups[0].cards.map((c) => c.badge)).toEqual([
      "×3",
      "×2",
      null,
    ])
  })

  it("groups by set across sets, in the chosen sections only", () => {
    const blocks = build(null, ["wanted"])

    expect(blocks.map((b) => b.section)).toEqual(["wanted"])
    expect(
      blocks[0]?.groups.map((g) => [g.title, g.cards.map((c) => c.label)]),
    ).toEqual([
      ["OP-09", ["OP09-019"]],
      ["ST-01", ["ST01-004"]],
    ])
  })
})

describe("layoutListImage", () => {
  const content = (count: number): ListImageContent => ({
    theme: "dark",
    kicker: "Trade list",
    user: { name: "Zweird", avatarSrc: null },
    scope: "OP-09",
    language: "EN",
    owned: 10,
    total: 20,
    totalLabel: "20 cards",
    footer: "opdex.example",
    emptyLabel: "Nothing here",
    blocks: [
      {
        section: "collection",
        title: "Collection",
        count: `${count} cards`,
        groups: [
          {
            title: null,
            cards: Array.from({ length: count }, (_, i) => ({
              printId: String(i),
              imageSrc: "",
              label: String(i),
              badge: null,
            })),
          },
        ],
      },
    ],
  })

  it("lays cards out 9 per row", () => {
    const layout = layoutListImage(content(10))
    const [block] = layout.blocks
    const [group] = block.groups
    const { cards } = group

    expect(layout.columns).toBe(9)
    expect(cards[9].x).toBe(cards[0].x)
    expect(cards[9].y).toBeGreaterThan(cards[0].y)
  })

  it("adds columns so huge lists stay under the canvas limit", () => {
    const layout = layoutListImage(content(3000))

    expect(layout.columns).toBeGreaterThan(9)
    expect(layout.height).toBeLessThanOrEqual(MAX_HEIGHT)
  })
})
