import type { Rect } from "./layout"
import { PRIMARY, PRIMARY_LIGHT, type Pen, font } from "./palette"
import { fitFont, pill } from "./primitives"
import type { ListImageContent } from "./types"

const drawAvatar = (
  { ctx, palette }: Pen,
  { image, name }: { image: HTMLImageElement | null; name: string },
  { x, y, size }: { x: number; y: number; size: number },
) => {
  const center = { x: x + size / 2, y: y + size / 2 }

  ctx.save()
  ctx.beginPath()
  ctx.arc(center.x, center.y, size / 2, 0, Math.PI * 2)
  ctx.fillStyle = palette.chip
  ctx.fill()
  ctx.clip()

  if (image) {
    ctx.drawImage(image, x, y, size, size)
  } else {
    ctx.fillStyle = palette.text
    ctx.font = font(size * 0.4)
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(name.slice(0, 2), center.x, center.y)
    ctx.textAlign = "left"
  }

  ctx.restore()
  ctx.lineWidth = 6
  ctx.strokeStyle = PRIMARY_LIGHT
  ctx.beginPath()
  ctx.arc(center.x, center.y, size / 2 + 3, 0, Math.PI * 2)
  ctx.stroke()
}

const drawProgress = (
  { ctx, palette }: Pen,
  content: ListImageContent,
  { left, right, y }: { left: number; right: number; y: number },
) => {
  const percent = content.total
    ? Math.round((content.owned / content.total) * 100)
    : 0
  const owned = String(content.owned)
  const width = right - left

  ctx.textBaseline = "alphabetic"
  ctx.fillStyle = palette.text
  ctx.font = font(48)
  ctx.fillText(owned, left, y - 22)
  const ownedWidth = ctx.measureText(owned).width

  ctx.fillStyle = palette.muted
  ctx.font = font(22, 700, false)
  ctx.fillText(` / ${content.totalLabel}`, left + ownedWidth + 4, y - 24)

  ctx.fillStyle = PRIMARY_LIGHT
  ctx.font = font(44)
  ctx.textAlign = "right"
  ctx.fillText(`${percent} %`, right, y - 22)
  ctx.textAlign = "left"

  ctx.fillStyle = palette.track
  ctx.beginPath()
  ctx.roundRect(left, y - 6, width, 12, 6)
  ctx.fill()

  const bar = ctx.createLinearGradient(left, 0, right, 0)

  bar.addColorStop(0, PRIMARY)
  bar.addColorStop(1, PRIMARY_LIGHT)
  ctx.fillStyle = bar
  ctx.beginPath()
  ctx.roundRect(left, y - 6, Math.max(12, (width * percent) / 100), 12, 6)
  ctx.fill()
}

const drawChips = (
  pen: Pen,
  content: ListImageContent,
  { x, y }: { x: number; y: number },
) => {
  const scopeWidth = pill(pen, {
    x,
    y,
    height: 40,
    text: content.scope,
    fill: pen.palette.chip,
    color: pen.palette.text,
    size: 20,
  })

  pill(pen, {
    x: x + scopeWidth + 12,
    y,
    height: 40,
    text: content.language,
    fill: PRIMARY,
    color: "#ffffff",
    size: 20,
  })
}

// The header card: kicker, avatar + name, scope and language chips, progress.
export const drawProfile = (
  pen: Pen,
  {
    content,
    avatar,
  }: { content: ListImageContent; avatar: HTMLImageElement | null },
  { x, y, width, height }: Rect,
) => {
  const { ctx, palette } = pen
  const left = x + 52
  const name = content.user.name.toUpperCase()

  ctx.fillStyle = palette.panel
  ctx.strokeStyle = palette.panelBorder
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, 32)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = PRIMARY_LIGHT
  ctx.font = font(22, 800, false)
  ctx.letterSpacing = "6px"
  ctx.textBaseline = "alphabetic"
  ctx.fillText(content.kicker.toUpperCase(), left, y + 62)
  ctx.letterSpacing = "0px"

  drawAvatar(pen, { image: avatar, name }, { x: left, y: y + 86, size: 104 })

  ctx.fillStyle = palette.text
  fitFont(pen, name, { maxWidth: x + width - left - 184, size: 88 })
  ctx.fillText(name, left + 136, y + 168)

  drawChips(pen, content, { x: left, y: y + 210 })
  drawProgress(pen, content, {
    left,
    right: x + width - 52,
    y: y + height - 44,
  })
}
