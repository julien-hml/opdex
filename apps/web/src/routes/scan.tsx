import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { PageTitle } from "@/components/layout/page-title"
import { ScanCapture } from "@/components/scan/scan-capture"
import { ScanFound } from "@/components/scan/scan-found"
import { ScanMessage } from "@/components/scan/scan-message"
import { type CardLanguage, isCardLanguage } from "@/lib/cards"
import { meQuery } from "@/lib/queries/me"
import { useScanCard } from "@/lib/queries/scan"

type ScanSearch = { card?: string; lang?: CardLanguage }

type ScanResult = Awaited<
  ReturnType<ReturnType<typeof useScanCard>["mutateAsync"]>
>

// What the scan found: the card, or why there is none.
const ScanOutcome = ({
  result,
  search,
}: {
  result: ScanResult
  search: ScanSearch
}) => {
  const { t } = useTranslation()

  if (result.status === "unreadable") {
    return <ScanMessage>{t("scan.unreadable")}</ScanMessage>
  }

  if (result.status === "unknownCard") {
    return (
      <ScanMessage>
        {t("scan.unknownCard", { number: result.number })}
      </ScanMessage>
    )
  }

  return (
    <ScanFound
      result={result}
      printId={search.card ?? result.printId}
      language={search.lang ?? result.language}
    />
  )
}

const ScanPage = () => {
  const { t } = useTranslation()
  const scan = useScanCard()
  const search = Route.useSearch()
  const navigate = useNavigate({ from: "/scan" })

  const onPhoto = (file: File) =>
    scan.mutate(file, {
      // The URL holds the print shown: picking another print in the detail
      // (or another language) only changes it.
      onSuccess: (found) =>
        navigate({
          search:
            found.status === "found"
              ? { card: found.printId, lang: found.language }
              : {},
          replace: true,
        }),
    })

  return (
    <main className="container mx-auto flex max-w-5xl flex-col gap-6 px-4 pb-16">
      <PageTitle kicker={t("scan.kicker")}>{t("scan.title")}</PageTitle>
      <ScanCapture onPhoto={onPhoto} pending={scan.isPending} />
      <p className="text-muted-foreground -mt-3 text-sm">{t("scan.tip")}</p>
      {scan.isError ? <ScanMessage>{t("scan.failed")}</ScanMessage> : null}
      {scan.isSuccess ? (
        <ScanOutcome result={scan.data} search={search} />
      ) : null}
    </main>
  )
}

export const Route = createFileRoute("/scan")({
  validateSearch: (search: Record<string, unknown>): ScanSearch => ({
    ...(typeof search.card === "string" ? { card: search.card } : {}),
    ...(isCardLanguage(search.lang) ? { lang: search.lang } : {}),
  }),
  beforeLoad: async ({ context }) => {
    if (!(await context.queryClient.ensureQueryData(meQuery))) {
      throw redirect({ to: "/sign-in" })
    }
  },
  component: ScanPage,
})
