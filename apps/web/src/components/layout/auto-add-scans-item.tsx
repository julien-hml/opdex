import { useTranslation } from "react-i18next"
import { DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu"
import { useAutoAddScans } from "@/hooks/use-auto-add-scans"

// User menu setting: a scanned card is added to the collection at once.
export const AutoAddScansItem = () => {
  const { t } = useTranslation()
  const { enabled, setEnabled } = useAutoAddScans()

  return (
    <DropdownMenuCheckboxItem
      checked={enabled}
      onCheckedChange={(checked) => void setEnabled(checked)}
      closeOnClick={false}
      data-testid="auto-add-scans"
    >
      {t("scan.autoAdd")}
    </DropdownMenuCheckboxItem>
  )
}
