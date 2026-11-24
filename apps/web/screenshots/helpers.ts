import type { Page } from "@playwright/test"
import path from "node:path"

const OUTPUT_DIR = path.resolve(
  import.meta.dirname,
  "../../../docs/screenshots",
)

// Wait for fonts and images so screenshots are stable, then save to docs/.
export const capture = async (page: Page, name: string) => {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForLoadState("networkidle")
  await page.screenshot({ path: path.join(OUTPUT_DIR, `${name}.png`) })
}
