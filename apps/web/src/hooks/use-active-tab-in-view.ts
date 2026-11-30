import { useEffect, useRef } from "react"

// Keeps the active tab (`data-active`) of a horizontally scrolling tab bar in
// View: centered on load (at once) and on change (smoothly). Only the bar
// Scrolls, never the page (unlike scrollIntoView).
export const useActiveTabInView = <T extends HTMLElement>(active: string) => {
  const bar = useRef<T>(null)
  const loaded = useRef(false)

  useEffect(() => {
    const element = bar.current
    const tab = element?.querySelector<HTMLElement>("[data-active=true]")

    if (element && tab) {
      element.scrollTo({
        left: tab.offsetLeft - (element.clientWidth - tab.offsetWidth) / 2,
        behavior: loaded.current ? "smooth" : "instant",
      })
    }

    loaded.current = true
  }, [active])

  return bar
}
