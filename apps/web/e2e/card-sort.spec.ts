import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures"
import { gotoHydrated } from "./helpers"

// The official ids of the tiles shown, in order (their labels start with it).
const tileIds = (page: Page) =>
  page
    .getByTestId("card-tile")
    .evaluateAll((links) =>
      links.map((link) => link.getAttribute("aria-label")?.split(" ")[0]),
    )

// The print ids of the tiles shown (their links open ?card=<print id>).
const tilePrintIds = (page: Page) =>
  page
    .getByTestId("card-tile")
    .evaluateAll((links) =>
      links.map((link) =>
        new URL(link.getAttribute("href") ?? "", "http://x").searchParams.get(
          "card",
        ),
      ),
    )

// The cards the API sorts first: the reference for the order shown.
const apiFirst = async (page: Page, query: string) => {
  const response = await page.request.get(`/api/cards?${query}&pageSize=3`)
  const { result } = (await response.json()) as {
    result: { officialId: string }[]
  }

  return result.map((card) => card.officialId)
}

test.describe("card sort", () => {
  test("sorts the card list by price and keeps it after a reload", async ({
    page,
  }) => {
    await gotoHydrated(page, "/cards?lang=en&set=OP-01")

    await page.getByTestId("card-sort").click()
    await page.getByRole("option", { name: "Price: high to low" }).click()

    await expect(page).toHaveURL(/sort=price-desc/u)

    const expected = await apiFirst(page, "lang=en&set=OP-01&sort=price-desc")

    await expect
      .poll(async () => (await tileIds(page)).slice(0, 3))
      .toEqual(expected)

    await page.reload()
    await expect(page.getByTestId("card-sort")).toContainText(
      "Price: high to low",
    )
  })

  test("sorts a set page in the browser, with the filters", async ({
    page,
  }) => {
    await gotoHydrated(page, "/sets/OP-01?lang=en&sort=price-desc")

    const expected = await apiFirst(page, "lang=en&set=OP-01&sort=price-desc")

    await expect
      .poll(async () => (await tileIds(page)).slice(0, 3))
      .toEqual(expected)

    // Clearing the filters keeps the sort.
    await page.getByTestId("filter-rarity").click()
    await page.getByRole("option", { name: "Leader" }).click()
    await page.getByRole("button", { name: "Clear" }).click()
    await expect(page).toHaveURL(/sort=price-desc/u)
    await expect(page).not.toHaveURL(/rarity=/u)
  })

  test("sorts the collection by copies owned, in one grid", async ({
    page,
    signIn,
  }) => {
    await signIn()
    await gotoHydrated(page, "/cards?lang=en&set=OP-01")

    await expect(page.getByTestId("card-tile").first()).toBeVisible()
    const [first, second] = await tilePrintIds(page)

    for (const [printId, quantity] of [
      [first, 1],
      [second, 3],
    ] as const) {
      // eslint-disable-next-line no-await-in-loop
      const response = await page.request.put(
        `/api/collection/prints/${printId}/en`,
        { data: { quantity } },
      )

      expect(response.ok()).toBe(true)
    }

    await gotoHydrated(page, "/collection?lang=en&view=cards")
    await expect(page.getByTestId("set-group")).toHaveCount(1)

    await page.getByTestId("card-sort").click()
    await page.getByRole("option", { name: "Copies owned" }).click()

    await expect(page).toHaveURL(/sort=copies/u)
    await expect(page.getByTestId("set-group")).toHaveCount(0)
    await expect(page.getByTestId("card-tile")).toHaveCount(2)
    // The 3 copies before the 1.
    expect(await tilePrintIds(page)).toEqual([second, first])
  })
})
