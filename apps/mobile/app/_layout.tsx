import { PortalHost } from "@rn-primitives/portal"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ErrorBoundary, Stack } from "expo-router"
import { ThemeProvider } from "expo-router/react-navigation"
import { StatusBar } from "expo-status-bar"
import { useColorScheme } from "nativewind"
import { useState } from "react"
import { CardLanguageProvider } from "@/components/layout/card-language-provider"
import "@/global.css"
import { NAV_THEME } from "@/lib/theme"

export { ErrorBoundary }

const RootLayout = () => {
  const { colorScheme = "light" } = useColorScheme()
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: 1 } } }),
  )

  return (
    <QueryClientProvider client={queryClient}>
      <CardLanguageProvider>
        <ThemeProvider value={NAV_THEME[colorScheme]}>
          <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="sets/[code]" options={{ title: "" }} />
            <Stack.Screen
              name="cards/[printId]"
              options={{ title: "", presentation: "modal" }}
            />
          </Stack>
          <PortalHost />
        </ThemeProvider>
      </CardLanguageProvider>
    </QueryClientProvider>
  )
}

export default RootLayout
