import type { ListImageSection, ListImageTheme } from "./types"

export type Palette = {
  background: string
  glow: string
  panel: string
  panelBorder: string
  text: string
  muted: string
  chip: string
  track: string
  cardBorder: string
}

export type Pen = { ctx: CanvasRenderingContext2D; palette: Palette }

export const PRIMARY = "#d0312d"
export const PRIMARY_LIGHT = "#ff6b5e"

export const ACCENTS: Record<ListImageSection, string> = {
  wanted: PRIMARY_LIGHT,
  duplicates: "#34d399",
  collection: "#fbbf24",
}

export const PALETTES: Record<ListImageTheme, Palette> = {
  dark: {
    background: "#0e1016",
    glow: "rgba(208, 49, 45, 0.28)",
    panel: "#171a23",
    panelBorder: "rgba(255, 107, 94, 0.55)",
    text: "#ffffff",
    muted: "#9ba1ad",
    chip: "#262a35",
    track: "#2b2f3a",
    cardBorder: "rgba(255, 255, 255, 0.85)",
  },
  light: {
    background: "#f7f5f2",
    glow: "rgba(208, 49, 45, 0.14)",
    panel: "#ffffff",
    panelBorder: "rgba(208, 49, 45, 0.45)",
    text: "#14151a",
    muted: "#6b7080",
    chip: "#eeebe6",
    track: "#e6e2dc",
    cardBorder: "#ffffff",
  },
}

const FAMILY = `"Geist Variable", system-ui, sans-serif`

// The site's headings: black, italic.
export const font = (size: number, weight = 900, italic = true) =>
  `${italic ? "italic " : ""}${weight} ${size}px ${FAMILY}`
