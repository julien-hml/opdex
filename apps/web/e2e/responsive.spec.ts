import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

const pageWidth = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth)

// Fires a one-finger horizontal swipe on the element.
const swipe = (page: Page, testId: string, dx: number) =>
  page.getByTestId(testId).evaluate((element, distance) => {
    const touch = (x: number) =>
      new Touch({ identifier: 1, target: element, clientX: x, clientY: 400 })
    const start = touch(200)
    const end = touch(200 + distance)

    element.dispatchEvent(
      new TouchEvent("touchstart", {
        bubbles: true,
        touches: [start],
        changedTouches: [start],
      }),
    )
    element.dispatchEvent(
      new TouchEvent("touchend", {
        bubbles: true,
        touches: [],
        changedTouches: [end],
      }),
    )
  }, dx)

test.describe("on a phone", () => {
  for (const url of ["/", "/cards", "/sets", "/sets/OP-09?lang=en"]) {
    test(`${url} never scrolls sideways`, async ({ page }) => {
      await gotoHydrated(page, url)

      expect(await pageWidth(page)).toBe(390)
    })
  }

  test("the menu button opens the navigation", async ({ page }) => {
    await gotoHydrated(page, "/")
    await page.getByTestId("nav-menu").click()
    await page.getByRole("link", { name: "Sets" }).click()

    await expect(page).toHaveURL(/\/sets$/u)
    await expect(page.getByTestId("nav-menu")).toBeVisible()
  })

  test("the card detail steps with the arrows and swipes", async ({ page }) => {
    // "01 — 159": the position counter (OP09-001 and its parallel share a
    // name, so the name cannot tell them apart).
    const position = page.getByTestId("card-detail-position")

    await gotoHydrated(page, "/sets/OP-09?lang=en")
    await page.getByTestId("card-tile").first().click()
    await expect(position).toHaveText(/^01 /u)
    expect(await pageWidth(page)).toBe(390)

    await page.getByTestId("card-detail-next").click()
    await expect(position).toHaveText(/^02 /u)

    // Swipe right: back to the previous card.
    await swipe(page, "card-detail", 120)
    await expect(position).toHaveText(/^01 /u)

    // A short drag is not a swipe.
    await swipe(page, "card-detail", -30)
    await page.waitForTimeout(300)
    await expect(position).toHaveText(/^01 /u)

    await swipe(page, "card-detail", -120)
    await expect(position).toHaveText(/^02 /u)
  })
})
