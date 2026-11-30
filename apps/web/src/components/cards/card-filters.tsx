import {
  CARD_SORTS,
  CATEGORIES,
  COLORS,
  PRICE_RANGE_KEYS,
  RARITIES,
} from "@opdex/api/constants"
import { useSuspenseQuery } from "@tanstack/react-query"
import { SearchIcon, XIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { type CardFilterValues, hasActiveFilters } from "@/lib/filter-cards"
import { setsQuery } from "@/lib/queries/sets"
import type { ListSort } from "@/lib/sort-cards"
import { FilterSelect } from "./filter-select"
import { SortSelect } from "./sort-select"

type FilterKey = "set" | "color" | "category" | "rarity" | "price" | "sort"

type CardFiltersProps = {
  search: CardFilterValues
  onChange: (patch: Partial<Record<FilterKey | "q", string | null>>) => void
  // Sets offered by the set select: every set by default, the given codes
  // (e.g. the sets of a collection), or no select at all with `null` (a set
  // Page).
  setCodes?: string[] | null
  // The orders offered (the collection adds the copies owned).
  sorts?: readonly ListSort[]
}

const SEARCH_DEBOUNCE_MS = 250

// Every filter cleared; the sort is not a filter and stays.
const NO_FILTERS = {
  q: null,
  set: null,
  color: null,
  category: null,
  rarity: null,
  price: null,
}

const ClearFilters = ({ onClear }: { onClear: () => void }) => {
  const { t } = useTranslation()

  return (
    <Button variant="ghost" onClick={onClear}>
      <XIcon className="size-4" />
      {t("filters.clear")}
    </Button>
  )
}

export const CardFilters = ({
  search,
  onChange,
  setCodes,
  sorts = CARD_SORTS,
}: CardFiltersProps) => {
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
      {setCodes === null ? null : (
        <FilterSelect
          testId="filter-set"
          label={t("filters.set")}
          value={search.set}
          options={(setCodes ?? sets.map((set) => set.code)).map((code) => ({
            value: code,
            label: code,
          }))}
          onValueChange={(set) => onChange({ set })}
        />
      )}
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
      <FilterSelect
        testId="filter-price"
        label={t("filters.price")}
        value={search.price}
        options={translated("priceRanges", PRICE_RANGE_KEYS)}
        onValueChange={(price) => onChange({ price })}
      />
      <SortSelect
        value={search.sort}
        sorts={sorts}
        onValueChange={(sort) => onChange({ sort })}
      />
      {hasActiveFilters(search) ? (
        <ClearFilters
          onClear={() => {
            setQuery("")
            onChange(NO_FILTERS)
          }}
        />
      ) : null}
    </div>
  )
}
