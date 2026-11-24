import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Badge } from "@/components/ui/badge"
import { healthQuery } from "@/lib/queries/health"

const ApiStatus = () => {
  const { data, isPending } = useQuery(healthQuery)

  if (isPending) {
    return <Badge variant="outline">API…</Badge>
  }

  return data?.status === "ok" ? (
    <Badge data-testid="api-status">API online</Badge>
  ) : (
    <Badge data-testid="api-status" variant="destructive">
      API offline
    </Badge>
  )
}

const HomePage = () => (
  <main className="container mx-auto flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
    <h1 className="text-5xl font-black tracking-tight sm:text-7xl">
      OP<span className="text-primary">dex</span>
    </h1>
    <p className="text-muted-foreground max-w-xl text-lg">
      Every One Piece Card Game set, your collection in English, Japanese and
      French, and Cardmarket prices.
    </p>
    <ApiStatus />
  </main>
)

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(healthQuery).catch(() => null),
  component: HomePage,
})
