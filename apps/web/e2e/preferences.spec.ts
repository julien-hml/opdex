import type { Page } from "@playwright/test"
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
  const activeTab = (page: Page, lang: string) =>
    expect(page.getByTestId(`card-language-${lang}`)).toHaveClass(
      /border-primary/u,
    )

  const pick = async (page: Page, choice: string) => {
    await page.getByTestId("language-switcher").click()
    await page.getByTestId(`card-language-preference-${choice}`).click()
    await page.keyboard.press("Escape")
  }

  test("visitors keep it in this browser", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-09")
    await activeTab(page, "en")

    await pick(page, "jp")
    await activeTab(page, "jp")
    // The interface stays in English.
    await expect(page.locator("html")).toHaveAttribute("lang", "en")
    expect(
      await page.evaluate(() => localStorage.getItem("opdex:card-language")),
    ).toBe("jp")

    await gotoHydrated(page, "/cards")
    await activeTab(page, "jp")

    // Back to following the interface language.
    await pick(page, "auto")
    await activeTab(page, "en")
    expect(
      await page.evaluate(() => localStorage.getItem("opdex:card-language")),
    ).toBeNull()
  })

  test("signed-in users keep it in their settings, on every device", async ({
    page,
    browser,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/sets/OP-09")
    await pick(page, "fr")
    await activeTab(page, "fr")

    // Another browser with the same session but no localStorage: the
    // setting comes from the database, already in the server-rendered page.
    const other = await browser.newContext({
      storageState: { cookies: await page.context().cookies(), origins: [] },
    })
    const otherPage = await other.newPage()

    await otherPage.route("**/api/images/**", (route) => route.abort())
    await gotoHydrated(otherPage, "/sets/OP-09")
    await activeTab(otherPage, "fr")
    expect(
      await otherPage.evaluate(() =>
        localStorage.getItem("opdex:card-language"),
      ),
    ).toBeNull()
    await other.close()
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
