import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

// In the catalog fixture, OP-01 has prints of its own in English (OP01-001_p1)
// And in Japanese (OP01-001_p2); OP-09 has the same prints in every language.
test.describe("set page: exclusives", () => {
  test("lists the prints only some languages have", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-01?lang=en")

    await page.getByTestId("card-language-exclusive").click()

    await expect(page).toHaveURL(/lang=exclusive/u)
    const english = page.locator(
      '[data-testid="exclusive-group"][data-languages="en"]',
    )

    await expect(
      english.getByRole("link", { name: /^OP01-001_p1 /u }),
    ).toBeVisible()
    await expect(page.getByTestId("set-collection-panel")).toHaveCount(0)
  })

  test("says so when every language has the same prints", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-09?lang=exclusive")

    await expect(page.getByTestId("exclusives-empty")).toBeVisible()
  })
})
