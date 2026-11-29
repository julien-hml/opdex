import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

test.describe("missing cards", () => {
  test("a set page lists only the cards I miss, or own", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    const tiles = page.getByTestId("card-tile")
    const total = await tiles.count()
    const first = page.locator("li").filter({ has: tiles }).first()
    const name = await first
      .getByRole("link")
      .first()
      .getAttribute("aria-label")

    await first.hover()
    await first.getByTestId("quantity-increment").click()
    await expect(page.getByTestId("ownership-missing")).toContainText(
      String(total - 1),
    )

    await page.getByTestId("ownership-missing").click()
    await expect(page).toHaveURL(/owned=missing/u)
    await expect(tiles).toHaveCount(total - 1)
    await expect(page.getByLabel(name!)).toHaveCount(0)

    await page.getByTestId("ownership-owned").click()
    await expect(tiles).toHaveCount(1)
    await expect(page.getByLabel(name!)).toHaveCount(1)

    // Kept with the other filters, and after a reload.
    await page.reload()
    await expect(tiles).toHaveCount(1)
    await page.getByTestId("ownership-all").click()
    await expect(tiles).toHaveCount(total)
  })

  test("the panel's missing count opens the missing cards", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    const missing = await page.getByTestId("set-panel-missing").textContent()

    await page.getByTestId("set-panel-show-missing").click()
    await expect(page).toHaveURL(/owned=missing/u)
    await expect(page.getByTestId("card-tile")).toHaveCount(Number(missing))
  })

  test("visitors get no owned / missing filter", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-09?lang=en&owned=missing")
    await expect(page.getByTestId("card-tile").first()).toBeVisible()

    await expect(page.getByTestId("ownership-filter")).toHaveCount(0)
  })
})
