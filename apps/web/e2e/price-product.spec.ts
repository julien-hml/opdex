import { zoroProducts } from "./cardmarket-products"
import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

const PAGE =
  "https://www.cardmarket.com/fr/OnePiece/Products/Singles/Premium-Card-Collection-25th-Edition/Roronoa-Zoro-OP01-001?language=7"

test.describe("Cardmarket product of a print", () => {
  test("users who are not admins cannot choose it", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/cards?q=OP01-001&lang=jp")
    await page.getByTestId("card-tile").first().click()

    await expect(page.getByTestId("card-price")).toBeVisible()
    await expect(page.getByTestId("choose-cardmarket-product")).toHaveCount(0)
  })

  // The real chooser downloads Cardmarket's catalog: stub the API calls.
  test("admins choose the product a print is priced from", async ({
    page,
    signIn,
  }) => {
    const saved: unknown[] = []

    await page.route("**/api/admin/prints/*/cardmarket-products*", (route) =>
      route.fulfill({ json: { result: zoroProducts(), meta: {} } }),
    )
    await page.route("**/api/admin/prints/*/cardmarket-product", (route) => {
      saved.push(route.request().postDataJSON())

      return route.fulfill({
        json: {
          result: { history: 1, prints: 1, priced: 1, pricedAt: "2026-11-29" },
          meta: {},
        },
      })
    })
    await signIn("Robin", { role: "admin" })
    await gotoHydrated(page, "/cards?q=OP01-001&lang=jp")
    await page.getByTestId("card-tile").first().click()
    await page.getByTestId("choose-cardmarket-product").click()

    const dialog = page.getByTestId("cardmarket-product-dialog")
    const promo = dialog.getByTestId("cardmarket-product-698917")

    // The Japanese market's products first; a promo shows its expansion id.
    await expect(dialog.getByRole("radio").first()).toContainText(
      "Expansion #5267",
    )
    await expect(promo).toContainText("€62.86")
    await promo.click()
    await expect(promo).toHaveAttribute("aria-checked", "true")
    await dialog.getByTestId("cardmarket-product-link").fill(PAGE)
    await dialog.getByTestId("cardmarket-product-save").click()

    await expect(dialog).toBeHidden()
    expect(saved).toEqual([{ lang: "jp", idProduct: 698917, url: PAGE }])
  })
})
