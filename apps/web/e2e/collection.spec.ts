import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

test.describe("collection", () => {
  test("visitors are sent to sign in", async ({ page }) => {
    await gotoHydrated(page, "/collection")

    await expect(page).toHaveURL(/\/sign-in$/u)
  })

  test("the detail asks visitors to sign in to track a card", async ({
    page,
  }) => {
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    await page.getByTestId("card-tile").first().click()

    await expect(page.getByTestId("collection-controls")).toContainText(
      "Sign in",
    )
  })

  test("visitors get no quick add on the tiles", async ({ page }) => {
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    await expect(page.getByTestId("card-tile").first()).toBeVisible()

    await expect(page.getByTestId("quick-add")).toHaveCount(0)
  })

  test("quick add puts a copy in the tab's language from the grid", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/sets/OP-09?lang=jp")
    const tile = page
      .locator("li")
      .filter({ has: page.getByTestId("card-tile") })
      .first()

    await tile.hover()
    await tile.getByTestId("quick-add").click()
    await tile.getByTestId("quick-add").click()

    await expect(tile.getByTestId("owned-badge")).toHaveText("×2")
    // The click stays on the grid: no detail dialog.
    await expect(page).not.toHaveURL(/card=/u)

    await page.reload()
    await expect(tile.getByTestId("owned-badge")).toHaveText("×2")
    await tile.getByTestId("card-tile").click()
    await expect(page.getByTestId("quantity-jp")).toHaveText("2")
    await expect(page.getByTestId("quantity-en")).toHaveText("0")
  })

  test("adds copies per language and tracks duplicates", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/sets/OP-09?lang=fr")
    await page.getByTestId("card-tile").first().click()

    const french = page.getByTestId("collection-fr")

    await french.getByRole("button", { name: "Add a copy" }).click()
    await french.getByRole("button", { name: "Add a copy" }).click()
    await expect(page.getByTestId("quantity-fr")).toHaveText("2")
    await expect(french).toContainText("+1 duplicate")

    await page
      .getByTestId("collection-jp")
      .getByRole("button", { name: "Add a copy" })
      .click()
    await expect(page.getByTestId("quantity-jp")).toHaveText("1")

    await page.keyboard.press("Escape")
    // The badge sits next to the tile (with the quick add), in its <li>.
    await expect(
      page
        .getByRole("listitem")
        .filter({ has: page.getByTestId("card-tile") })
        .first()
        .getByTestId("owned-badge"),
    ).toHaveText("×2")

    await gotoHydrated(page, "/collection?lang=fr")
    await expect(page.getByTestId("stat-unique")).toHaveText("1")
    await expect(page.getByTestId("stat-copies")).toHaveText("2")
    await expect(page.getByTestId("stat-duplicates")).toHaveText("1")
    await expect(
      page
        .getByTestId("set-progress")
        .filter({ hasText: "OP-09" })
        .getByTestId("set-progress-count"),
    ).toContainText(/^1\//u)

    await page.getByTestId("view-duplicates").click()
    await expect(page.getByTestId("card-tile")).toHaveCount(1)
    await expect(page.getByTestId("owned-badge")).toHaveText("×1")
  })

  test("removing the last copy removes the card", async ({ page, signIn }) => {
    await signIn()
    await gotoHydrated(page, "/sets/OP-09?lang=en")
    await page.getByTestId("card-tile").first().click()
    const english = page.getByTestId("collection-en")

    await english.getByRole("button", { name: "Add a copy" }).click()
    await expect(page.getByTestId("quantity-en")).toHaveText("1")
    await Promise.all([
      page.waitForResponse(
        (r) => r.request().method() === "PUT" && r.url().includes("/en"),
      ),
      english.getByRole("button", { name: "Remove a copy" }).click(),
    ])
    await expect(page.getByTestId("quantity-en")).toHaveText("0")

    await gotoHydrated(page, "/collection?lang=en&view=cards")
    await expect(page.getByTestId("collection-empty")).toBeVisible()
  })
})
