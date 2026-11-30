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
      "https://www.cardmarket.com/en/OnePiece/Products/Singles/Romance-Dawn/Roronoa-Zoro-OP01-001-V1?language=1",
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

  test("users who are not admins cannot refresh a price", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/cards?q=OP01-001&lang=en")
    await page.getByTestId("card-tile").first().click()

    await expect(page.getByTestId("price-trend")).toContainText("€")
    await expect(page.getByTestId("refresh-price")).toHaveCount(0)
  })

  // The real refresh downloads the Cardmarket catalog: stub the API call.
  test("admins refresh the price of one card", async ({ page, signIn }) => {
    const release: { answer?: () => void } = {}
    const answered = new Promise<void>((resolve) => {
      release.answer = resolve
    })
    const calls: string[] = []

    await page.route("**/api/admin/prints/*/prices", async (route) => {
      calls.push(route.request().method())
      await answered
      await route.fulfill({
        json: {
          result: { prints: 1, priced: 2, pricedAt: new Date().toISOString() },
          meta: {},
        },
      })
    })
    await signIn("Robin", { role: "admin" })
    await gotoHydrated(page, "/cards?q=OP01-001&lang=en")
    await page.getByTestId("card-tile").first().click()

    const button = page.getByTestId("refresh-price")

    await expect(button).toHaveAccessibleName("Refresh price")
    await button.click()
    await expect(button).toBeDisabled()
    await expect(button).toHaveAccessibleName("Refreshing price…")

    release.answer?.()

    await expect(button).toBeEnabled()
    await expect(button).toHaveAccessibleName("Refresh price")
    expect(calls).toEqual(["POST"])
  })
})
