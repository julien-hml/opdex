import type { QueryClient } from "@tanstack/react-query"
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router"
import { type ReactNode, useEffect, useMemo } from "react"
import { I18nextProvider } from "react-i18next"
import { SiteHeader } from "@/components/layout/site-header"
import { TooltipProvider } from "@/components/ui/tooltip"
import { createI18n, resources } from "@/i18n"
import { getPreferences } from "@/lib/preferences"
import { meQuery } from "@/lib/queries/me"
import { themeScript } from "@/lib/theme"
import appCss from "@/styles.css?url"

type RouterContext = {
  queryClient: QueryClient
}

const RootDocument = ({ children }: { children: ReactNode }) => {
  const { preferences } = Route.useRouteContext()
  const i18n = useMemo(
    () => createI18n(preferences.locale),
    [preferences.locale],
  )

  // Lets e2e tests wait until event handlers are attached.
  useEffect(() => {
    document.documentElement.dataset.hydrated = "true"
  }, [])

  return (
    <html
      lang={preferences.locale}
      className={preferences.theme === "dark" ? "dark" : ""}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: themeScript(preferences.theme) }}
        />
        <HeadContent />
      </head>
      <body className="bg-background text-foreground min-h-dvh font-sans antialiased">
        <I18nextProvider i18n={i18n}>
          <TooltipProvider>{children}</TooltipProvider>
        </I18nextProvider>
        <Scripts />
      </body>
    </html>
  )
}

const RootComponent = () => (
  <RootDocument>
    <SiteHeader />
    <Outlet />
  </RootDocument>
)

export const Route = createRootRouteWithContext<RouterContext>()({
  beforeLoad: async ({ context }) => {
    await context.queryClient.ensureQueryData(meQuery)

    return { preferences: getPreferences() }
  },
  head: ({ match }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        title:
          resources[match.context.preferences.locale].translation.app.title,
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  component: RootComponent,
})
