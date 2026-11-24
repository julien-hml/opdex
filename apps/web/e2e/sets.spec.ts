import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

// Runs against the fixture catalog (`pnpm db:seed`) or a full import.
test.describe("sets", () => {
  test("lists sets grouped by kind and opens one", async ({ page }) => {
    await gotoHydrated(page, "/sets")

    await expect(
      page.getByRole("heading", { name: "Booster packs" }),
    ).toBeVisible()
    await page.getByTestId("set-tile").filter({ hasText: "OP-09" }).click()

    await expect(page).toHaveURL(/\/sets\/OP-09/u)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "EMPERORS IN THE NEW WORLD",
    )
    await expect(page.getByTestId("card-tile").first()).toBeVisible()
  })

  test("switches the card language", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-09")
    const firstCard = page.getByTestId("card-tile").first()

    await expect(firstCard).toContainText("OP09-001")
    await page.getByTestId("card-language-jp").click()

    await expect(page).toHaveURL(/lang=jp/u)
    await expect(firstCard.getByRole("img")).toHaveAttribute(
      "src",
      "/api/images/jp/OP09-001.png",
    )

    await page.getByTestId("card-language-fr").click()
    await expect(firstCard.getByRole("img")).toHaveAttribute(
      "src",
      /\/api\/images\/fr\/OP09-001\.(?:png|webp)$/u,
    )
  })

  test("says when a set is not released in a language", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-01?lang=fr")

    await expect(page.getByTestId("set-empty")).toBeVisible()
  })

  test("uses the interface language as default card language", async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: "fr-FR" })
    const page = await context.newPage()

    await gotoHydrated(page, "/sets/OP-09")

    await expect(page.getByTestId("card-language-fr")).toHaveClass(
      /border-primary/u,
    )
    await context.close()
  })

  test("returns a not found page for an unknown set", async ({ page }) => {
    const response = await page.goto("/sets/XX-99")

    expect(response?.status()).toBe(404)
  })
})
