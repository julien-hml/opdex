import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

// Prices come from the Cardmarket fixture in CI (`pnpm db:seed`) or a real sync.
test.describe("prices", () => {
  test("the card detail links to its Cardmarket product in English", async ({
    page,
  }) => {
    await gotoHydrated(page, "/cards?q=OP01-001&lang=en")
    await page.getByTestId("card-tile").first().click()

    const price = page.getByTestId("card-price")

    await expect(page.getByTestId("price-trend")).toContainText("€")
    await expect(
      price.getByRole("link", { name: "Cardmarket" }),
    ).toHaveAttribute(
      "href",
      /cardmarket\.com\/en\/OnePiece\/Products\?idProduct=\d+&language=1$/u,
    )
  })

  test("the collection shows its value", async ({ page, signIn }) => {
    await signIn()
    await gotoHydrated(page, "/cards?q=OP01-001&lang=en")
    await page.getByTestId("card-tile").first().click()
    await page
      .getByTestId("collection-en")
      .getByRole("button", { name: "Add a copy" })
      .click()
    await expect(page.getByTestId("quantity-en")).toHaveText("1")
    const trend = await page.getByTestId("price-trend").textContent()

    await gotoHydrated(page, "/collection?lang=en")

    await expect(page.getByTestId("stat-value")).toHaveText(trend ?? "")
  })
})
