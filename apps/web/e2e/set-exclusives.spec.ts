import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

test.describe("set page: exclusives", () => {
  test("lists the prints only some languages have", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-18?lang=en")

    await page.getByTestId("card-language-exclusive").click()

    await expect(page).toHaveURL(/lang=exclusive/u)
    // OP18-009_p1 came out in French only.
    const french = page.locator(
      '[data-testid="exclusive-group"][data-languages="fr"]',
    )

    await expect(
      french.getByRole("link", { name: /^OP18-009_p1 /u }),
    ).toBeVisible()
    await expect(page.getByTestId("set-collection-panel")).toHaveCount(0)
  })

  test("a set out in one language has no exclusive tab", async ({ page }) => {
    await gotoHydrated(page, "/sets/EB-04?lang=jp")
    await expect(page.getByTestId("card-tile").first()).toBeVisible()

    await expect(page.getByTestId("card-language-exclusive")).toHaveCount(0)
  })
})
