import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { CheckCircle2Icon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { CardDetailView } from "@/components/cards/detail/card-detail-view"
import { useAutoAddScans } from "@/hooks/use-auto-add-scans"
import type { CardLanguage } from "@/lib/cards"
import { cardQuery } from "@/lib/queries/cards"
import { AddCopyButton } from "./add-copy-button"

export type ScanFoundResult = {
  number: string
  printId: string
  certain: boolean
  added: number | null
}

type ScanFoundProps = {
  result: ScanFoundResult
  // The print and language shown: the scanned one, or another the user
  // Picked in the prints of the detail.
  printId: string
  language: CardLanguage
}

const Banner = ({ result, printId, language }: ScanFoundProps) => {
  const { t } = useTranslation()
  const { enabled } = useAutoAddScans()

  if (result.added !== null && printId === result.printId) {
    return (
      <p
        className="flex items-center gap-2 font-bold text-emerald-500"
        data-testid="scan-added"
      >
        <CheckCircle2Icon className="size-5" />
        {t("scan.added", { count: result.added })}
      </p>
    )
  }

  const hint = result.certain
    ? !enabled && t("scan.autoAddOff")
    : t("scan.pickPrint", { number: result.number })

  return (
    <div
      className="flex flex-wrap items-center gap-3"
      data-testid="scan-not-added"
    >
      {hint ? (
        <p className="text-muted-foreground font-semibold">{hint}</p>
      ) : null}
      <AddCopyButton
        key={`${printId}-${language}`}
        printId={printId}
        lang={language}
      />
    </div>
  )
}

// The card found: added or not, then its detail (price, set, number, the
// Copies owned, the other prints to pick from).
export const ScanFound = (props: ScanFoundProps) => {
  const navigate = useNavigate({ from: "/scan" })
  const { data: card } = useQuery(cardQuery(props.printId, props.language))

  return (
    <section className="flex flex-col gap-4" data-testid="scan-result">
      <Banner {...props} />
      {card ? (
        <div className="rounded-2xl bg-neutral-950 p-5 text-white sm:p-8">
          <CardDetailView
            card={card}
            language={props.language}
            onLanguageChange={(lang) =>
              void navigate({
                search: (prev) => ({ ...prev, lang }),
                replace: true,
                resetScroll: false,
              })
            }
          />
        </div>
      ) : null}
    </section>
  )
}
