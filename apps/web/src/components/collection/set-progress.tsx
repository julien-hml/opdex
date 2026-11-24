import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import type { CardLanguage } from "@/lib/cards"
import { cn } from "@/lib/utils"

type SetProgressProps = {
  code: string
  name: string | null
  owned: number
  total: number
  lang: CardLanguage
}

// One set of the binder: owned / total with a progress bar.
export const SetProgress = ({
  code,
  name,
  owned,
  total,
  lang,
}: SetProgressProps) => {
  const { t } = useTranslation()
  const percent = total ? Math.round((owned / total) * 100) : 0

  return (
    <Link
      to="/sets/$code"
      params={{ code }}
      search={{ lang }}
      data-testid="set-progress"
      className="bg-card hover:border-primary/60 flex flex-col gap-2 rounded-xl border p-4 transition hover:-translate-y-0.5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-heading text-xl font-black uppercase italic">
          {code}
        </span>
        <span
          className="text-sm font-black tabular-nums"
          data-testid="set-progress-count"
        >
          {owned}
          <span className="text-muted-foreground font-bold">/{total}</span>
        </span>
      </div>
      <span className="text-muted-foreground line-clamp-1 text-xs font-semibold">
        {name}
      </span>
      <div
        className="bg-muted h-2 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t("collection.completion", { code })}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500",
            percent === 100 ? "bg-emerald-500" : "bg-primary",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </Link>
  )
}
