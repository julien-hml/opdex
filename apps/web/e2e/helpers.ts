import type { Page } from "@playwright/test"

export const gotoHydrated = async (page: Page, url: string) => {
  // Not "load": that would wait for every card image from the official CDN.
  await page.goto(url, { waitUntil: "domcontentloaded" })
  await page.locator("html[data-hydrated=true]").waitFor({ state: "attached" })
}
