import { RefreshCwIcon, TriangleAlertIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { useRefreshPrintPrice } from "@/hooks/use-refresh-print-price"

// Admin only, in the price block: refetches this print's Cardmarket prices.
export const RefreshPriceButton = ({ printId }: { printId: string }) => {
  const { t } = useTranslation()
  const { mutate, isPending, isError } = useRefreshPrintPrice(printId)
  const label = isError ? t("price.refreshFailed") : t("price.refresh")
  const Icon = isError ? TriangleAlertIcon : RefreshCwIcon

  return (
    <Button
      variant="ghost"
      size="icon-xs"
      className="text-white/70 hover:bg-white/10 hover:text-white"
      disabled={isPending}
      aria-label={isPending ? t("price.refreshing") : label}
      title={isPending ? t("price.refreshing") : label}
      onClick={() => {
        mutate()
      }}
      data-testid="refresh-price"
    >
      <Icon className={isPending ? "animate-spin" : ""} />
    </Button>
  )
}
