import { CheckIcon, RefreshCwIcon, TriangleAlertIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import type { CatalogRefreshState } from "@/hooks/use-catalog-refresh"

const LOOKS = {
  idle: [RefreshCwIcon, "admin.refresh"],
  running: [RefreshCwIcon, "admin.refreshing"],
  succeeded: [CheckIcon, "admin.refreshed"],
  failed: [TriangleAlertIcon, "admin.refreshFailed"],
} as const

// Admin menu entry: stays open while the refresh runs so its outcome is seen,
// And stays disabled while any refresh runs (see useCatalogRefresh).
export const RefreshCatalogItem = ({
  state,
  onStart,
}: {
  state: CatalogRefreshState
  onStart: () => void
}) => {
  const { t } = useTranslation()
  const [Icon, label] = LOOKS[state]
  const running = state === "running"

  return (
    <DropdownMenuItem
      closeOnClick={false}
      disabled={running}
      onClick={onStart}
      data-testid="admin-refresh"
    >
      <Icon className={running ? "size-4 animate-spin" : "size-4"} />
      {t(label)}
    </DropdownMenuItem>
  )
}
