// "OP-09" -> "OP09-", "P" -> "P-", "OP14-EB04" -> "OP14-"
const nativePrefix = (setCode: string) => {
  const [series = setCode, number = ""] = setCode.split("-")

  return /^\d+$/u.test(number) ? `${series}${number}-` : `${series}-`
}

// Collector-number order: the set's own cards first, then the reprints it
// Contains (e.g. OP04-119_p1 in OP-09), each group by code then variant.
export const sortForSet = <T extends { officialId: string }>(
  cards: T[],
  setCode: string,
) => {
  const prefix = nativePrefix(setCode)

  return [...cards].sort(
    (a, b) =>
      Number(!a.officialId.startsWith(prefix)) -
        Number(!b.officialId.startsWith(prefix)) ||
      a.officialId.localeCompare(b.officialId, "en", { numeric: true }),
  )
}
