import { CheckIcon, RefreshCwIcon, TriangleAlertIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import type {
  CatalogRefreshScope,
  CatalogRefreshState,
} from "@/lib/catalog-refresh-view"

const ICONS = {
  idle: RefreshCwIcon,
  running: RefreshCwIcon,
  succeeded: CheckIcon,
  failed: TriangleAlertIcon,
} as const

const LABELS = {
  all: { idle: "admin.refresh", succeeded: "admin.refreshed" },
  cards: { idle: "admin.refreshCards", succeeded: "admin.refreshedCards" },
  prices: { idle: "admin.refreshPrices", succeeded: "admin.refreshedPrices" },
} as const

const TEST_IDS = {
  all: "admin-refresh",
  cards: "admin-refresh-cards",
  prices: "admin-refresh-prices",
} as const

// One admin menu entry per scope. Each stays open while its refresh runs so
// The outcome is seen, and all are disabled while any refresh runs (see
// UseCatalogRefresh): only the running one shows the spinner.
export const RefreshCatalogItem = ({
  scope,
  refresh,
  onStart,
}: {
  scope: CatalogRefreshScope
  refresh: { state: CatalogRefreshState; scope: CatalogRefreshScope | null }
  onStart: (scope: CatalogRefreshScope) => void
}) => {
  const { t } = useTranslation()
  const state = refresh.scope === scope ? refresh.state : "idle"
  const Icon = ICONS[state]
  const labels = LABELS[scope]
  const label = {
    idle: t(labels.idle),
    running: t("admin.refreshing"),
    succeeded: t(labels.succeeded),
    failed: t("admin.refreshFailed"),
  }[state]

  return (
    <DropdownMenuItem
      closeOnClick={false}
      disabled={refresh.state === "running"}
      onClick={() => {
        onStart(scope)
      }}
      data-testid={TEST_IDS[scope]}
    >
      <Icon
        className={state === "running" ? "size-4 animate-spin" : "size-4"}
      />
      {label}
    </DropdownMenuItem>
  )
}
