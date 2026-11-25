import { type ComponentProps, type PointerEvent, useRef } from "react"
import { TILT_RESET, type TiltVars, tiltFromPointer } from "@/lib/tilt"
import { cn } from "@/lib/utils"

type HoloCardProps = ComponentProps<"div"> & { foil?: boolean }

const applyVars = (element: HTMLElement, vars: TiltVars) => {
  for (const [name, value] of Object.entries(vars)) {
    element.style.setProperty(name, value)
  }
}

// 3D tilt + glare (+ foil sheen) driven by CSS variables. Pointer moves write
// The variables directly on the element: no React re-render per frame.
export const HoloCard = ({ foil, className, ...props }: HoloCardProps) => {
  const ref = useRef<HTMLDivElement>(null)

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const element = ref.current

    if (!element || event.pointerType === "touch") {
      return
    }

    const rect = element.getBoundingClientRect()

    element.dataset.active = ""
    applyVars(
      element,
      tiltFromPointer(
        (event.clientX - rect.left) / rect.width,
        (event.clientY - rect.top) / rect.height,
      ),
    )
  }

  const onPointerLeave = () => {
    if (ref.current) {
      delete ref.current.dataset.active
      applyVars(ref.current, TILT_RESET)
    }
  }

  return (
    <div
      ref={ref}
      data-foil={foil ? "" : null}
      className={cn("holo-card rounded-[4.5%/3.3%]", className)}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      {...props}
    />
  )
}
