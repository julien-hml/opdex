import {
  drawBackground,
  drawBlockTitle,
  drawCard,
  drawFooter,
} from "./draw-blocks"
import { drawProfile } from "./draw-profile"
import { type ListImageLayout, layoutListImage } from "./layout"
import { PALETTES, type Pen, font } from "./palette"
import { drawWordmark, loadImage, loadImages } from "./primitives"
import type { ListImageContent } from "./types"

const drawHeader = (pen: Pen) => {
  drawWordmark(pen, { x: 56, y: 92, size: 64 })
}

const drawBlocks = (
  pen: Pen,
  content: ListImageContent,
  {
    layout,
    images,
  }: {
    layout: ListImageLayout
    images: Map<string, HTMLImageElement | null>
  },
) => {
  const { ctx, palette } = pen

  content.blocks.forEach((block, blockIndex) => {
    const placed = layout.blocks[blockIndex]

    drawBlockTitle(pen, block, placed.title)

    if (placed.empty) {
      ctx.fillStyle = palette.muted
      ctx.font = font(26, 600, false)
      ctx.textBaseline = "middle"
      ctx.fillText(content.emptyLabel, placed.empty.x, placed.empty.y + 20)
    }

    block.groups
      .filter((group) => group.cards.length > 0)
      .forEach((group, groupIndex) => {
        const placedGroup = placed.groups[groupIndex]

        if (placedGroup.title && group.title) {
          ctx.fillStyle = palette.muted
          ctx.font = font(24)
          ctx.textBaseline = "middle"
          ctx.fillText(
            group.title,
            placedGroup.title.x,
            placedGroup.title.y + 16,
          )
        }

        group.cards.forEach((card, cardIndex) => {
          drawCard(
            pen,
            { ...card, image: images.get(card.imageSrc) ?? null },
            placedGroup.cards[cardIndex],
          )
        })
      })
  })
}

// Draws the list on a canvas sized by layoutListImage.
export const renderListImage = async (content: ListImageContent) => {
  const layout = layoutListImage(content)
  const sources = content.blocks.flatMap((block) =>
    block.groups.flatMap((group) => group.cards.map((card) => card.imageSrc)),
  )

  await document.fonts.load(font(40))

  const [images, avatar] = await Promise.all([
    loadImages([...new Set(sources)]),
    content.user.avatarSrc
      ? loadImage(content.user.avatarSrc, true)
      : Promise.resolve(null),
  ])
  const canvas = document.createElement("canvas")

  canvas.width = layout.width
  canvas.height = layout.height

  const pen: Pen = {
    ctx: canvas.getContext("2d")!,
    palette: PALETTES[content.theme],
  }

  drawBackground(pen, layout)
  drawHeader(pen)
  drawProfile(pen, { content, avatar }, layout.profile)
  drawBlocks(pen, content, { layout, images })
  drawFooter(pen, content.footer, layout.footer)

  return canvas
}
