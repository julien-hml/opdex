import type { ListImageContent } from "./types"

export const WIDTH = 1080
export const PADDING = 56
export const GAP = 12
export const CARD_RATIO = 88 / 63
export const HEADER_HEIGHT = 120
export const PROFILE_HEIGHT = 380
export const BLOCK_TITLE_HEIGHT = 96
export const GROUP_TITLE_HEIGHT = 40
export const EMPTY_HEIGHT = 60
export const FOOTER_HEIGHT = 120
// Browsers refuse taller canvases (Chrome: 32,767 px).
export const MAX_HEIGHT = 30_000

const COLUMN_OPTIONS = [9, 12, 15, 18, 24] as const

export type Rect = { x: number; y: number; width: number; height: number }

export type ListImageLayout = {
  width: number
  height: number
  columns: number
  cardWidth: number
  cardHeight: number
  profile: Rect
  blocks: {
    title: Rect
    groups: { title: Rect | null; cards: Rect[] }[]
    empty: Rect | null
  }[]
  footer: Rect
}

const layoutWith = (
  content: ListImageContent,
  columns: number,
): ListImageLayout => {
  const cardWidth = (WIDTH - 2 * PADDING - (columns - 1) * GAP) / columns
  const cardHeight = cardWidth * CARD_RATIO
  const profile = {
    x: PADDING / 2,
    y: HEADER_HEIGHT,
    width: WIDTH - PADDING,
    height: PROFILE_HEIGHT,
  }
  let y = profile.y + profile.height + 40

  const blocks = content.blocks.map((block) => {
    const title = {
      x: PADDING,
      y,
      width: WIDTH - 2 * PADDING,
      height: BLOCK_TITLE_HEIGHT,
    }

    y += BLOCK_TITLE_HEIGHT + 24

    const cardCount = block.groups.reduce((acc, g) => acc + g.cards.length, 0)
    const empty =
      cardCount === 0
        ? { x: PADDING, y, width: WIDTH - 2 * PADDING, height: EMPTY_HEIGHT }
        : null

    if (empty) {
      y += EMPTY_HEIGHT
    }

    const groups = block.groups
      .filter((group) => group.cards.length > 0)
      .map((group) => {
        const groupTitle = group.title
          ? {
              x: PADDING,
              y,
              width: WIDTH - 2 * PADDING,
              height: GROUP_TITLE_HEIGHT,
            }
          : null

        if (groupTitle) {
          y += GROUP_TITLE_HEIGHT
        }

        const cards = group.cards.map((_, index) => ({
          x: PADDING + (index % columns) * (cardWidth + GAP),
          y: y + Math.floor(index / columns) * (cardHeight + GAP),
          width: cardWidth,
          height: cardHeight,
        }))

        y += Math.ceil(group.cards.length / columns) * (cardHeight + GAP) + 12

        return { title: groupTitle, cards }
      })

    y += 32

    return { title, groups, empty }
  })

  const footer = {
    x: PADDING,
    y,
    width: WIDTH - 2 * PADDING,
    height: FOOTER_HEIGHT,
  }

  return {
    width: WIDTH,
    height: Math.ceil(y + FOOTER_HEIGHT),
    columns,
    cardWidth,
    cardHeight,
    profile,
    blocks,
    footer,
  }
}

// Positions of everything on the image. Long lists get more, smaller cards
// Per row so the image stays under the browsers' canvas size limit.
export const layoutListImage = (content: ListImageContent) => {
  for (const columns of COLUMN_OPTIONS) {
    const layout = layoutWith(content, columns)

    if (layout.height <= MAX_HEIGHT) {
      return layout
    }
  }

  return layoutWith(content, COLUMN_OPTIONS.at(-1)!)
}
