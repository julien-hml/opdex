import { CATEGORIES, COLORS, RARITIES } from "@opdex/api/constants"
import { useSuspenseQuery } from "@tanstack/react-query"
import { SearchIcon, XIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { CardListSearch } from "@/lib/card-search"
import { setsQuery } from "@/lib/queries/sets"

type FilterKey = "set" | "color" | "category" | "rarity"

type CardFiltersProps = {
  search: CardListSearch
  onChange: (patch: Partial<Record<FilterKey | "q", string | null>>) => void
}

const ALL = "__all__"
const SEARCH_DEBOUNCE_MS = 250

const FilterSelect = ({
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

export const CardFilters = ({ search, onChange }: CardFiltersProps) => {
  const { t } = useTranslation()
  const { data: sets } = useSuspenseQuery(setsQuery)
  const [query, setQuery] = useState(search.q ?? "")
  const translated = (prefix: string, values: readonly string[]) =>
    values.map((value) => ({
      value,
      label: t(`${prefix}.${value}`, { defaultValue: value }),
    }))

  useEffect(() => {
    if (query === (search.q ?? "")) {
      return () => null
    }

    const timeout = setTimeout(
      () => onChange({ q: query || null }),
      SEARCH_DEBOUNCE_MS,
    )

    return () => clearTimeout(timeout)
  }, [query, search.q, onChange])

  const active = Boolean(
    search.q ?? search.set ?? search.color ?? search.category ?? search.rarity,
  )

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-60 flex-1">
        <SearchIcon className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("filters.search")}
          className="pl-9"
          data-testid="card-search"
        />
      </div>
      <FilterSelect
        testId="filter-set"
        label={t("filters.set")}
        value={search.set}
        options={sets.map((set) => ({ value: set.code, label: set.code }))}
        onValueChange={(set) => onChange({ set })}
      />
      <FilterSelect
        testId="filter-color"
        label={t("filters.color")}
        value={search.color}
        options={translated("colors", COLORS)}
        onValueChange={(color) => onChange({ color })}
      />
      <FilterSelect
        testId="filter-category"
        label={t("filters.category")}
        value={search.category}
        options={translated("categories", CATEGORIES)}
        onValueChange={(category) => onChange({ category })}
      />
      <FilterSelect
        testId="filter-rarity"
        label={t("filters.rarity")}
        value={search.rarity}
        options={translated("rarities", RARITIES)}
        onValueChange={(rarity) => onChange({ rarity })}
      />
      {active ? (
        <Button
          variant="ghost"
          onClick={() => {
            setQuery("")
            onChange({
              q: null,
              set: null,
              color: null,
              category: null,
              rarity: null,
            })
          }}
        >
          <XIcon className="size-4" />
          {t("filters.clear")}
        </Button>
      ) : null}
    </div>
  )
}
