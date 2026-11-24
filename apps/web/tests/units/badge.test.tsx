import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Badge } from "@/components/ui/badge"

describe("Badge", () => {
  it("renders its content with the variant slot", () => {
    render(<Badge variant="destructive">API offline</Badge>)

    const badge = screen.getByText("API offline")

    expect(badge.dataset.slot).toBe("badge")
    expect(badge.className).toContain("destructive")
  })
})
