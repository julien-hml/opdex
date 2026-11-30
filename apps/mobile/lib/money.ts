// Cardmarket prices are stored in euro cents.
export const formatEuros = (cents: number | null) =>
  cents === null
    ? "—"
    : new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: "EUR",
      }).format(cents / 100)
