import {
  DarkTheme,
  DefaultTheme,
  type Theme,
} from "expo-router/react-navigation"

// Same values as global.css, for what NativeWind does not style (navigation
// Headers and tab bars, icons colored through props).
export const THEME = {
  light: {
    background: "hsl(40 33% 98%)",
    foreground: "hsl(0 0% 3.9%)",
    card: "hsl(0 0% 100%)",
    primary: "hsl(0 74% 45%)",
    mutedForeground: "hsl(0 0% 45.1%)",
    destructive: "hsl(0 84.2% 60.2%)",
    border: "hsl(0 0% 89.8%)",
  },
  dark: {
    background: "hsl(222 22% 8%)",
    foreground: "hsl(0 0% 98%)",
    card: "hsl(222 16% 12%)",
    primary: "hsl(3 77% 60%)",
    mutedForeground: "hsl(0 0% 63.9%)",
    destructive: "hsl(0 70.9% 59.4%)",
    border: "hsl(222 12% 20%)",
  },
}

const navTheme = (base: Theme, colors: (typeof THEME)["light"]): Theme => ({
  ...base,
  colors: {
    background: colors.background,
    border: colors.border,
    card: colors.card,
    notification: colors.destructive,
    primary: colors.primary,
    text: colors.foreground,
  },
})

export const NAV_THEME: Record<"light" | "dark", Theme> = {
  light: navTheme(DefaultTheme, THEME.light),
  dark: navTheme(DarkTheme, THEME.dark),
}
