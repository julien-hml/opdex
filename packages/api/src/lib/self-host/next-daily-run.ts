const DAY_MS = 24 * 60 * 60 * 1000

// Milliseconds from `now` until the next `HH:MM` UTC (tomorrow's when today's
// Has passed or is now).
export const msUntilNextDailyRun = (time: string, now: Date) => {
  const [hours, minutes] = time.split(":").map(Number)
  const next = new Date(now)

  next.setUTCHours(hours, minutes, 0, 0)

  if (next.getTime() <= now.getTime()) {
    next.setTime(next.getTime() + DAY_MS)
  }

  return next.getTime() - now.getTime()
}
