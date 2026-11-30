import type { Page } from "@playwright/test"
import path from "node:path"

const OUTPUT_DIR = path.resolve(
  import.meta.dirname,
  "../../../docs/screenshots",
)

// Wait for fonts and images so screenshots are stable, then save to docs/.
export const gotoHydrated = async (page: Page, url: string) => {
  // Not "load": that would wait for every card image from the official CDN.
  await page.goto(url, { waitUntil: "domcontentloaded" })
  await page.locator("html[data-hydrated=true]").waitFor({ state: "attached" })
}

export const capture = async (page: Page, name: string) => {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForLoadState("networkidle")
  // Let entrance animations and in-viewport images finish (not the endless
  // Ones, such as a loading spinner).
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation.effect?.getComputedTiming().iterations !==
            Number.POSITIVE_INFINITY,
        )
        .map((animation) => animation.finished),
    ),
  )
  await page.waitForFunction(() =>
    [...document.images]
      .filter((image) => image.getBoundingClientRect().top < window.innerHeight)
      .every((image) => image.complete),
  )
  await page.screenshot({ path: path.join(OUTPUT_DIR, `${name}.png`) })
}
