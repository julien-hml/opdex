// A year of trend changes (euro cents), for the stubbed price history.
export const yearOfPrices = (end = new Date("2026-11-29T00:00:00Z")) =>
  Array.from({ length: 24 }, (_, index) => {
    const day = new Date(end.getTime() - (23 - index) * 15 * 86_400_000)

    return {
      date: day.toISOString().slice(0, 10),
      trend: Math.round(42_000 + 9000 * Math.sin(index / 3) + index * 700),
      low: null,
    }
  })
