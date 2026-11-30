import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

// A narrow phone: All + EN + JP + FR (with counts) + Exclusives do not fit.
test.use({ viewport: { width: 320, height: 700 }, hasTouch: true })

const bounds = (testId: string) => (page: Page) =>
  page.getByTestId(testId).evaluate((element) => {
    const { left, right } = element.getBoundingClientRect()

    return { left, right }
  })

test.describe("language tabs", () => {
  test("scroll sideways, the page does not, the active tab in view", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/sets/OP-09?lang=exclusive")

    const tabs = page.getByTestId("card-language-tabs")
    const active = page.getByTestId("card-language-exclusive")

    await expect(active).toHaveAttribute("aria-current", "page")
    // The tabs overflow their bar, which scrolls; the page does not.
    expect(
      await tabs.evaluate((bar) => bar.scrollWidth > bar.clientWidth),
    ).toBe(true)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320)

    // The last tab, active on load, is scrolled fully into the bar.
    await expect
      .poll(async () => {
        const bar = await bounds("card-language-tabs")(page)
        const tab = await bounds("card-language-exclusive")(page)

        return tab.left >= bar.left - 1 && tab.right <= bar.right + 1
      })
      .toBe(true)

    // Switching back to the first tab brings it into view.
    await page.getByTestId("card-language-tabs").evaluate((bar) => {
      bar.scrollLeft = bar.scrollWidth
    })
    await page.goto("/sets/OP-09?lang=all")
    await expect
      .poll(async () => {
        const bar = await bounds("card-language-tabs")(page)
        const tab = await bounds("card-language-all")(page)

        return tab.left >= bar.left - 1 && tab.right <= bar.right + 1
      })
      .toBe(true)
  })
})
