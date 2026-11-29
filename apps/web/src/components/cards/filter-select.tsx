import { useTranslation } from "react-i18next"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const ALL = "__all__"

// One facet of the card filters, with an "All" choice clearing it.
export const FilterSelect = ({
  label,
  value,
  options,
  onValueChange,
  testId,
}: {
  label: string
  value: string | undefined
  options: { value: string; label: string }[]
  onValueChange: (value: string | null) => void
  testId: string
}) => {
  const { t } = useTranslation()

  return (
    <Select
      value={value ?? ALL}
      onValueChange={(next) => onValueChange(next === ALL ? null : next!)}
      items={[{ value: ALL, label: t("filters.all") }, ...options]}
    >
      <SelectTrigger className="min-w-36" data-testid={testId}>
        <span className="text-muted-foreground">{label}:</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{t("filters.all")}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
