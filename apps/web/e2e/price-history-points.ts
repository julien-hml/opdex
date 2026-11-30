// The 10 latest trend changes (euro cents), unevenly spread over months as
// Real ones are, for the stubbed price history.
const DAYS_AGO = [210, 160, 152, 95, 60, 41, 30, 12, 5, 0]

export const yearOfPrices = (end = new Date("2026-11-29T00:00:00Z")) =>
  DAYS_AGO.map((daysAgo, index) => {
    const day = new Date(end.getTime() - daysAgo * 86_400_000)

    return {
      date: day.toISOString().slice(0, 10),
      trend: Math.round(42_000 + 9000 * Math.sin(index / 3) + index * 700),
      low: null,
    }
  })
