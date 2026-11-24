const MAX_TILT_DEG = 10

export type TiltVars = {
  "--rx": string
  "--ry": string
  "--mx": string
  "--my": string
  "--o": string
}

// Pointer position inside the card (0..1) -> CSS variables for the holo card.
// Top-right corner tilts the card towards the viewer at the top and right.
export const tiltFromPointer = (px: number, py: number): TiltVars => {
  const x = Math.min(Math.max(px, 0), 1)
  const y = Math.min(Math.max(py, 0), 1)

  return {
    "--rx": `${((0.5 - y) * 2 * MAX_TILT_DEG).toFixed(2)}deg`,
    "--ry": `${((x - 0.5) * 2 * MAX_TILT_DEG).toFixed(2)}deg`,
    "--mx": `${(x * 100).toFixed(1)}%`,
    "--my": `${(y * 100).toFixed(1)}%`,
    "--o": "1",
  }
}

export const TILT_RESET: TiltVars = {
  "--rx": "0deg",
  "--ry": "0deg",
  "--mx": "50%",
  "--my": "50%",
  "--o": "0",
}

const FOIL_RARITIES = new Set([
  "SuperRare",
  "SecretRare",
  "TreasureRare",
  "Special",
])

// Parallels (_p1…) and high rarities get the rainbow sheen.
export const isFoil = (card: { rarity: string; variant: string }) =>
  FOIL_RARITIES.has(card.rarity) || card.variant.startsWith("p")
