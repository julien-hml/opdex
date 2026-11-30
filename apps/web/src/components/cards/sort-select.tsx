import { ArrowDownUpIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ListSort } from "@/lib/sort-cards"

// The order of a card list; collector number by default.
export const SortSelect = ({
  value,
  sorts,
  onValueChange,
}: {
  value: ListSort | undefined
  sorts: readonly ListSort[]
  onValueChange: (sort: ListSort) => void
}) => {
  const { t } = useTranslation()
  const items = sorts.map((sort) => ({ value: sort, label: t(`sort.${sort}`) }))

  return (
    <Select
      value={value ?? "number"}
      onValueChange={(next) => {
        onValueChange(next!)
      }}
      items={items}
    >
      <SelectTrigger className="min-w-44" data-testid="card-sort">
        <ArrowDownUpIcon className="text-muted-foreground size-4" />
        <span className="text-muted-foreground">{t("sort.label")}:</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
