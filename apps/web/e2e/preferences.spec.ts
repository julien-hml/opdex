import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

test.describe("language", () => {
  test("follows the browser language on first visit", async ({ browser }) => {
    const context = await browser.newContext({ locale: "fr-FR" })
    const page = await context.newPage()

    await gotoHydrated(page, "/")

    await expect(page.locator("html")).toHaveAttribute("lang", "fr")
    await expect(page.getByTestId("api-status")).toHaveText("API en ligne")
    await context.close()
  })

  test("switches to French and remembers it", async ({ page }) => {
    await gotoHydrated(page, "/")
    await expect(page.getByTestId("tagline")).toContainText("Every One Piece")

    await page.getByTestId("language-switcher").click()
    await page
      .getByRole("menuitemradio", { name: "Français", exact: true })
      .click()

    await expect(page.getByTestId("tagline")).toContainText("Toutes les")
    await expect(page.locator("html")).toHaveAttribute("lang", "fr")

    await page.reload()
    await expect(page.getByTestId("tagline")).toContainText("Toutes les")
    await expect(page).toHaveTitle(/Le dex/u)
  })
})

test.describe("card language", () => {
  test("opens every list on the preferred card language", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-09")
    await expect(page.getByTestId("card-language-en")).toHaveClass(
      /border-primary/u,
    )

    await page.getByTestId("language-switcher").click()
    await page.getByTestId("card-language-preference-jp").click()

    await expect(page.getByTestId("card-language-jp")).toHaveClass(
      /border-primary/u,
    )
    // The interface stays in English.
    await expect(page.locator("html")).toHaveAttribute("lang", "en")

    await gotoHydrated(page, "/cards")
    await expect(page.getByTestId("card-language-jp")).toHaveClass(
      /border-primary/u,
    )

    // Back to following the interface language.
    await page.getByTestId("language-switcher").click()
    await page.getByTestId("card-language-preference-auto").click()
    await expect(page.getByTestId("card-language-en")).toHaveClass(
      /border-primary/u,
    )
  })
})

test.describe("theme", () => {
  test("switches to dark mode and keeps it after reload", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" })
    await gotoHydrated(page, "/")
    await expect(page.locator("html")).not.toHaveClass(/dark/u)

    await page.getByTestId("theme-toggle").click()
    await page.getByRole("menuitemradio", { name: "Dark" }).click()
    await expect(page.locator("html")).toHaveClass(/dark/u)

    await page.reload()
    await expect(page.locator("html")).toHaveClass(/dark/u)
  })

  test("system theme follows the OS preference", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" })
    await gotoHydrated(page, "/")

    await expect(page.locator("html")).toHaveClass(/dark/u)
  })
})
