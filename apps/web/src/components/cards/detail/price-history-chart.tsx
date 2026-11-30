import { useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { usePreferences } from "@/hooks/use-preferences"
import type { CardLanguage } from "@/lib/cards"
import { formatEuros } from "@/lib/money"
import { priceHistoryQuery } from "@/lib/queries/cards"

// One series on the dark detail panel: a gold checked for contrast and
// Lightness against it (dataviz validator, dark mode).
const config = {
  trend: { label: "Trend", color: "#cf8f00" },
} satisfies ChartConfig

// Whole euros on the axis ("€350"), cents in the tooltip.
const axisEuros = (cents: number, locale: string) =>
  new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(cents / 100)

// The y axis fits the prices (not from zero): the changes stay readable.
const Y_DOMAIN: [(min: number) => number, (max: number) => number] = [
  (min) => Math.max(0, Math.floor(min * 0.95)),
  (max) => Math.ceil(max * 1.05),
]

// "2026-11-20" read as that calendar day wherever the browser is.
const dayOf = (date: string) => new Date(`${date}T12:00:00Z`)

// The trend of the print over the last year: a step line (the price holds
// Until it changes), crosshair tooltip, and the same points as a table for
// Screen readers. Nothing until two days are known.
export const PriceHistoryChart = ({
  printId,
  language,
}: {
  printId: string
  language: CardLanguage
}) => {
  const { t } = useTranslation()
  const { locale } = usePreferences()
  const { data: points = [] } = useQuery(priceHistoryQuery(printId, language))
  const shortDay = (date: string) =>
    dayOf(date).toLocaleDateString(locale, { day: "numeric", month: "short" })
  const longDay = (date: string) => dayOf(date).toLocaleDateString(locale)

  if (points.length === 0) {
    return null
  }

  if (points.length === 1) {
    return (
      <p className="mt-3 text-xs text-white/60" data-testid="price-history">
        {t("price.historyStarts", { date: longDay(points[0].date) })}
      </p>
    )
  }

  return (
    <figure className="mt-4" data-testid="price-history">
      <figcaption className="mb-1 text-[10px] font-black tracking-[0.18em] text-white/60 uppercase">
        {t("price.history")}
      </figcaption>
      <ChartContainer
        config={config}
        className="aspect-auto h-32 w-full [&_.recharts-cartesian-axis-tick_text]:fill-white/60 [&_.recharts-cartesian-grid_line]:stroke-white/10"
      >
        <LineChart data={points} margin={{ left: 4, right: 4, top: 4 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            minTickGap={32}
            tickFormatter={shortDay}
          />
          <YAxis
            width={56}
            tickLine={false}
            axisLine={false}
            tickCount={3}
            domain={Y_DOMAIN}
            tickFormatter={(cents: number) => axisEuros(cents, locale)}
          />
          <ChartTooltip
            cursor={{ stroke: "rgb(255 255 255 / 0.3)" }}
            content={
              <ChartTooltipContent
                // The panel is dark in both themes.
                className="border-white/15 bg-neutral-900 text-white"
                hideIndicator
                labelFormatter={(label) => longDay(String(label))}
                formatter={(value) => (
                  <span className="font-bold tabular-nums">
                    {formatEuros(Number(value), locale)}
                  </span>
                )}
              />
            }
          />
          <Line
            dataKey="trend"
            type="stepAfter"
            stroke="var(--color-trend)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ChartContainer>
      <table className="sr-only">
        <caption>{t("price.history")}</caption>
        <tbody>
          {points.map((point) => (
            <tr key={point.date}>
              <th scope="row">{longDay(point.date)}</th>
              <td>{formatEuros(point.trend, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
