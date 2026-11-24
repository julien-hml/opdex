import { expect, test } from "@playwright/test"

test("home page renders and reaches the API", async ({ page }) => {
  await page.goto("/")

  await expect(page).toHaveTitle(/OPdex/u)
  await expect(page.getByRole("heading", { level: 1 })).toContainText("OP")
  await expect(page.getByTestId("api-status")).toHaveText("API online")
})

test("API health endpoint answers", async ({ request }) => {
  const response = await request.get("/api/health")

  expect(response.status()).toBe(200)
  expect(await response.json()).toEqual({
    result: { status: "ok" },
    meta: {},
  })
})
