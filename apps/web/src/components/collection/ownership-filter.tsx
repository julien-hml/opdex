import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import type { Ownership } from "@/lib/ownership"
import { cn } from "@/lib/utils"

type OwnershipFilterProps = {
  value?: Ownership
  // Null until the owned copies are loaded (or signed out): no pills.
  counts: { owned: number; missing: number } | null
}

// All / owned / missing pills of a set page (signed-in users), with counts.
export const OwnershipFilter = ({ value, counts }: OwnershipFilterProps) => {
  const { t } = useTranslation()

  if (!counts) {
    return null
  }

  const { owned, missing } = counts
  const options = [
    { key: "all", ownership: null, count: owned + missing },
    { key: "owned", ownership: "owned", count: owned },
    { key: "missing", ownership: "missing", count: missing },
  ] as const

  return (
    <nav
      className="flex flex-wrap gap-2"
      aria-label={t("ownership.label")}
      data-testid="ownership-filter"
    >
      {options.map((option) => {
        const active = (value ?? null) === option.ownership

        return (
          <Link
            key={option.key}
            to="."
            search={
              ((prev: Record<string, unknown>) => ({
                ...prev,
                owned: option.ownership ?? null,
                card: null,
              })) as never
            }
            replace
            resetScroll={false}
            aria-current={active}
            data-testid={`ownership-${option.key}`}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold transition",
              active
                ? "bg-foreground text-background"
                : "bg-muted hover:bg-accent",
            )}
          >
            {t(`ownership.${option.key}`)}
            <span className="tabular-nums opacity-60">{option.count}</span>
          </Link>
        )
      })}
    </nav>
  )
}
