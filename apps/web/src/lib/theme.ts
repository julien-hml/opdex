export const THEMES = ["light", "dark", "system"] as const

export type Theme = (typeof THEMES)[number]

export const THEME_COOKIE = "theme"

export const isTheme = (value: unknown): value is Theme =>
  THEMES.includes(value as Theme)

export const parseTheme = (value: string | null): Theme =>
  isTheme(value) ? value : "system"

// Runs before paint: resolves "system" with the media query so the page never
// Flashes the wrong theme (the cookie only stores the user's choice).
export const themeScript = (theme: Theme) =>
  `(()=>{const t=${JSON.stringify(theme)};const d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light"})()`

export const applyTheme = (theme: Theme) => {
  const dark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  document.documentElement.classList.toggle("dark", dark)
  document.documentElement.style.colorScheme = dark ? "dark" : "light"
}
