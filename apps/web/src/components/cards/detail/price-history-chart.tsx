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

// Axis labels: whole euros ("€350"), or cents when the prices span less
// Than €5 (else a cheap card's ticks all read "€2").
const axisEuros = (cents: number, locale: string, withCents: boolean) =>
  new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: withCents ? 2 : 0,
    maximumFractionDigits: withCents ? 2 : 0,
  }).format(cents / 100)

const CENTS_BELOW_SPAN = 500

// The y axis fits the prices (not from zero): the changes stay readable.
const Y_DOMAIN: [(min: number) => number, (max: number) => number] = [
  (min) => Math.max(0, Math.floor(min * 0.95)),
  (max) => Math.ceil(max * 1.05),
]

// "2026-11-20" read as that calendar day wherever the browser is.
const dayOf = (date: string) => new Date(`${date}T12:00:00Z`)

// The print's latest trend prices (up to 10, as Cardmarket's chart: ten days
// In a row or a few months apart), one evenly spaced point each, joined by a
// Curve; crosshair tooltip, and the same points as a table for screen
// Readers. One day only: where the history starts.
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

  const trends = points.map((point) => point.trend)
  const withCents = Math.max(...trends) - Math.min(...trends) < CENTS_BELOW_SPAN

  return (
    <figure
      className="rounded-xl border border-white/10 bg-white/5 p-4"
      data-testid="price-history"
    >
      <figcaption className="mb-2 text-[10px] font-black tracking-[0.18em] text-white/60 uppercase">
        {t("price.history")}
      </figcaption>
      {points.length === 1 ? (
        <p className="text-sm text-white/60">
          {t("price.historyStarts", { date: longDay(points[0].date) })}
        </p>
      ) : (
        <PriceLine
          points={points}
          shortDay={shortDay}
          longDay={longDay}
          axisLabel={(cents) => axisEuros(cents, locale, withCents)}
          euros={(cents) => formatEuros(cents, locale)}
        />
      )}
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

type PriceLineProps = {
  points: { date: string; trend: number }[]
  shortDay: (date: string) => string
  longDay: (date: string) => string
  axisLabel: (cents: number) => string
  euros: (cents: number) => string
}

const PriceLine = ({
  points,
  shortDay,
  longDay,
  axisLabel,
  euros,
}: PriceLineProps) => (
  <ChartContainer
    config={config}
    className="aspect-auto h-44 w-full [&_.recharts-cartesian-axis-tick_text]:fill-white/60 [&_.recharts-cartesian-grid_line]:stroke-white/10"
  >
    <LineChart data={points} margin={{ left: 4, right: 4, top: 4 }}>
      <CartesianGrid vertical={false} />
      <XAxis
        dataKey="date"
        tickLine={false}
        axisLine={false}
        // A label under every point, whatever the days between them; only
        // The ones that do not fit are left out (phones).
        interval="preserveStartEnd"
        minTickGap={4}
        padding={{ left: 16, right: 24 }}
        tickFormatter={shortDay}
      />
      <YAxis
        width={56}
        tickLine={false}
        axisLine={false}
        tickCount={3}
        domain={Y_DOMAIN}
        tickFormatter={axisLabel}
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
                {euros(Number(value))}
              </span>
            )}
          />
        }
      />
      <Line
        dataKey="trend"
        // A curve that never overshoots between two prices.
        type="monotone"
        stroke="var(--color-trend)"
        strokeWidth={2}
        dot={{ r: 3, fill: "var(--color-trend)", strokeWidth: 0 }}
        activeDot={{ r: 5, strokeWidth: 0 }}
        isAnimationActive={false}
      />
    </LineChart>
  </ChartContainer>
)
