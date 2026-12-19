import { logger } from "../logger/logger"
import { msUntilNextDailyRun } from "./next-daily-run"

// In-process stand-in for the Cloudflare Cron Trigger: runs `task` every day
// At `time` (HH:MM, UTC). Returns a function that stops it.
export const scheduleDaily = (time: string, task: () => Promise<unknown>) => {
  const plan = (): NodeJS.Timeout =>
    setTimeout(
      () => {
        task()
          .catch((err: unknown) => {
            logger.error({ err: String(err) }, "Scheduled task failed")
          })
          .finally(() => {
            timer = plan()
          })
      },
      msUntilNextDailyRun(time, new Date()),
    ).unref()

  let timer = plan()

  return () => clearTimeout(timer)
}
