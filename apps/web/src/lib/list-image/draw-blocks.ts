import type { ListImageLayout, Rect } from "./layout"
import { ACCENTS, type Pen, font } from "./palette"
import { drawWordmark, pill } from "./primitives"
import type { ListImageSection } from "./types"

export const drawBackground = (
  { ctx, palette }: Pen,
  { width, height }: Pick<ListImageLayout, "width" | "height">,
) => {
  const glow = ctx.createRadialGradient(width, 0, 0, width, 0, 900)

  ctx.fillStyle = palette.background
  ctx.fillRect(0, 0, width, height)
  glow.addColorStop(0, palette.glow)
  glow.addColorStop(1, "transparent")
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  // A red slash in the bottom corner, like the site's accents.
  ctx.fillStyle = palette.glow
  ctx.beginPath()
  ctx.moveTo(width, height - 420)
  ctx.lineTo(width, height)
  ctx.lineTo(width - 300, height)
  ctx.closePath()
  ctx.fill()
}

const divider = ({ ctx, palette }: Pen, { x, y, width }: Rect) => {
  ctx.strokeStyle = palette.track
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + width, y)
  ctx.stroke()
}

// Accent bar, big title, the count in a pill, then a divider.
export const drawBlockTitle = (
  pen: Pen,
  block: { title: string; count: string; section: ListImageSection },
  rect: Rect,
) => {
  const { ctx, palette } = pen
  const { x, y, width, height } = rect
  const accent = ACCENTS[block.section]
  const middle = y + height / 2

  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.roundRect(x, middle - 20, 8, 40, 4)
  ctx.fill()

  ctx.fillStyle = palette.text
  ctx.font = font(54)
  ctx.textBaseline = "middle"
  ctx.fillText(block.title.toUpperCase(), x + 28, middle + 2)

  ctx.font = font(24, 800, false)
  const countWidth = ctx.measureText(block.count).width + 48

  ctx.fillStyle = palette.chip
  ctx.beginPath()
  ctx.roundRect(x + width - countWidth, middle - 26, countWidth, 52, 26)
  ctx.fill()
  ctx.fillStyle = accent
  ctx.fillText(block.count, x + width - countWidth + 24, middle + 1)

  divider(pen, { ...rect, y: y + height })
}

const drawBadge = (pen: Pen, badge: string, rect: Rect & { size: number }) => {
  const { x, y, width, size } = rect

  pen.ctx.font = font(size, 800, false)
  const badgeWidth = pen.ctx.measureText(badge).width + size * 1.5

  pill(pen, {
    x: x + width - badgeWidth + 6,
    y: y - 8,
    height: size * 1.7,
    text: badge,
    fill: ACCENTS.duplicates,
    color: "#06281c",
    size,
  })
}

// One card: image, white frame, collector number and the ×n badge.
export const drawCard = (
  pen: Pen,
  card: {
    label: string
    badge: string | null
    image: HTMLImageElement | null
  },
  rect: Rect,
) => {
  const { ctx, palette } = pen
  const { x, y, width, height } = rect
  const radius = width * 0.06
  const size = Math.max(12, Math.round(width * 0.15))

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.fillStyle = palette.chip
  ctx.fill()
  ctx.clip()

  if (card.image) {
    ctx.drawImage(card.image, x, y, width, height)
  }

  ctx.restore()
  ctx.strokeStyle = palette.cardBorder
  ctx.lineWidth = Math.max(2, width * 0.03)
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.stroke()

  pill(pen, {
    x: x + 5,
    y: y + height - size * 1.7 - 5,
    height: size * 1.7,
    text: card.label,
    fill: "rgba(10, 10, 14, 0.85)",
    color: "#ffffff",
    size,
  })

  if (card.badge) {
    drawBadge(pen, card.badge, { ...rect, size })
  }
}

// Divider, then the wordmark and the site host, centered.
export const drawFooter = (pen: Pen, footer: string, rect: Rect) => {
  const { ctx, palette } = pen
  const { x, y, width } = rect

  divider(pen, rect)
  ctx.font = font(36)
  const wordmarkWidth = ctx.measureText("OPDEX").width

  ctx.font = font(26, 700, false)
  const start =
    x + (width - wordmarkWidth - 20 - ctx.measureText(footer).width) / 2

  drawWordmark(pen, { x: start, y: y + 72, size: 36 })
  ctx.font = font(26, 700, false)
  ctx.fillStyle = palette.muted
  ctx.fillText(footer, start + wordmarkWidth + 20, y + 70)
}
