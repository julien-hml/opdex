import { CheckIcon, RefreshCwIcon, TriangleAlertIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useRefreshCatalog } from "@/lib/queries/admin"

// Admin menu entry: stays open while the refresh runs so its outcome is seen.
export const RefreshCatalogItem = () => {
  const { t } = useTranslation()
  const { mutate, isPending, isSuccess, isError } = useRefreshCatalog()

  const [Icon, label] = (() => {
    if (isPending) {
      return [RefreshCwIcon, t("admin.refreshing")] as const
    }

    if (isSuccess) {
      return [CheckIcon, t("admin.refreshed")] as const
    }

    if (isError) {
      return [TriangleAlertIcon, t("admin.refreshFailed")] as const
    }

    return [RefreshCwIcon, t("admin.refresh")] as const
  })()

  return (
    <DropdownMenuItem
      closeOnClick={false}
      disabled={isPending}
      onClick={() => {
        mutate()
      }}
      data-testid="admin-refresh"
    >
      <Icon className={isPending ? "size-4 animate-spin" : "size-4"} />
      {label}
    </DropdownMenuItem>
  )
}
