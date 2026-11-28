import { PRIMARY, type Pen, font } from "./palette"

export const loadImage = (src: string, crossOrigin: boolean) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image()

    if (crossOrigin) {
      image.crossOrigin = "anonymous"
    }

    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })

// A handful at a time: the image route is a Worker reading R2.
export const loadImages = async (sources: string[], parallel = 8) => {
  const images = new Map<string, HTMLImageElement | null>()
  let next = 0

  const worker = async () => {
    while (next < sources.length) {
      const src = sources[next]

      next += 1
      // eslint-disable-next-line no-await-in-loop
      images.set(src, await loadImage(src, false))
    }
  }

  await Promise.all(Array.from({ length: parallel }, worker))

  return images
}

export type PillOptions = {
  x: number
  y: number
  height: number
  text: string
  fill: string
  color: string
  size: number
}

export const pillWidth = (
  { ctx }: Pen,
  { text, height, size }: Pick<PillOptions, "text" | "height" | "size">,
) => {
  ctx.font = font(size, 800, false)

  return ctx.measureText(text).width + height * 0.9
}

// Rounded label; returns its width.
export const pill = (pen: Pen, options: PillOptions) => {
  const { ctx } = pen
  const { x, y, height, text, fill, color } = options
  const width = pillWidth(pen, options)

  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, height / 2)
  ctx.fill()
  ctx.fillStyle = color
  ctx.textBaseline = "middle"
  ctx.fillText(text, x + height * 0.45, y + height / 2 + 1)

  return width
}

// Shrinks the heading font until the text fits.
export const fitFont = (
  { ctx }: Pen,
  text: string,
  { maxWidth, size }: { maxWidth: number; size: number },
) => {
  let current = size

  ctx.font = font(current)

  while (ctx.measureText(text).width > maxWidth && current > 24) {
    current -= 4
    ctx.font = font(current)
  }
}

// "OP" + red "DEX", like the site header; returns its width.
export const drawWordmark = (
  { ctx, palette }: Pen,
  { x, y, size }: { x: number; y: number; size: number },
) => {
  ctx.font = font(size)
  ctx.textBaseline = "alphabetic"
  ctx.fillStyle = palette.text
  ctx.fillText("OP", x, y)
  ctx.fillStyle = PRIMARY
  ctx.fillText("DEX", x + ctx.measureText("OP").width, y)

  return ctx.measureText("OPDEX").width
}
