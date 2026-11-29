import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

test.describe("collection lists", () => {
  test("the collection's sets are split by type", async ({ page, signIn }) => {
    await signIn()
    await gotoHydrated(page, "/collection?lang=en")

    await expect(page.getByTestId("collection-kind").first()).toContainText(
      "Booster",
    )
    expect(await page.getByTestId("collection-kind").count()).toBeGreaterThan(1)
  })
})
