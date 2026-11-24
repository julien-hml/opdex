import type { CardDetail } from "@opdex/api"
import { useTranslation } from "react-i18next"

const COLOR_SWATCHES: Record<string, string> = {
  Red: "bg-red-600",
  Green: "bg-green-600",
  Blue: "bg-blue-600",
  Purple: "bg-purple-600",
  Black: "bg-zinc-900 ring-1 ring-white/30",
  Yellow: "bg-yellow-400",
}

const Stat = ({ label, value }: { label: string; value: number | null }) => (
  <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
    <dt className="text-[10px] font-black tracking-[0.18em] text-white/60 uppercase">
      {label}
    </dt>
    <dd className="text-2xl font-black italic tabular-nums">{value ?? "—"}</dd>
  </div>
)

export const CardStats = ({ card }: { card: CardDetail }) => {
  const { t } = useTranslation()
  const isLeader = card.category === "Leader"

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
        <span className="rounded border border-white/20 px-2 py-0.5 uppercase">
          {t(`categories.${card.category}`, { defaultValue: card.category })}
        </span>
        {card.colors.map((color) => (
          <span key={color} className="flex items-center gap-1.5">
            <span
              className={`size-3 rounded-full ${COLOR_SWATCHES[color] ?? "bg-white"}`}
            />
            {t(`colors.${color}`, { defaultValue: color })}
          </span>
        ))}
        {card.attributes.map((attribute) => (
          <span key={attribute} className="text-white/70">
            {attribute}
          </span>
        ))}
      </div>
      <dl className="grid grid-cols-3 gap-2">
        <Stat
          label={isLeader ? t("detail.life") : t("detail.cost")}
          value={card.cost}
        />
        <Stat label={t("detail.power")} value={card.power} />
        <Stat label={t("detail.counter")} value={card.counter} />
      </dl>
    </div>
  )
}
