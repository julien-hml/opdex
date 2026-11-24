import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import { healthQuery } from "@/lib/queries/health"

const ApiStatus = () => {
  const { t } = useTranslation()
  const { data, isPending } = useQuery(healthQuery)

  if (isPending) {
    return <Badge variant="outline">{t("api.checking")}</Badge>
  }

  return data?.status === "ok" ? (
    <Badge data-testid="api-status">{t("api.online")}</Badge>
  ) : (
    <Badge data-testid="api-status" variant="destructive">
      {t("api.offline")}
    </Badge>
  )
}

const HomePage = () => {
  const { t } = useTranslation()

  return (
    <main className="container mx-auto flex min-h-[calc(100dvh-3.5rem)] flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="font-heading text-6xl font-black tracking-tight uppercase italic sm:text-8xl">
        OP<span className="text-primary">dex</span>
      </h1>
      <p
        className="text-muted-foreground max-w-xl text-lg"
        data-testid="tagline"
      >
        {t("app.tagline")}
      </p>
      <ApiStatus />
    </main>
  )
}

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(healthQuery).catch(() => null),
  component: HomePage,
})
