import { expect, test } from "../e2e/fixtures"
import { capture, gotoHydrated } from "./helpers"

test.use({
  viewport: { width: 360, height: 640 },
  hasTouch: true,
  stubImages: false,
})

// Signed in, every tab: they scroll sideways, the active one in view.
test("mobile: scrollable language tabs", async ({ page, signIn }) => {
  await signIn()
  await gotoHydrated(page, "/sets/OP-09?lang=exclusive")
  await expect(page.getByTestId("card-language-exclusive")).toHaveAttribute(
    "aria-current",
    "page",
  )
  await capture(page, "language-tabs-mobile")
})
