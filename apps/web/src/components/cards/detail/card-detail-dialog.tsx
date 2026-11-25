import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { XIcon } from "lucide-react"
import { type KeyboardEvent, type TouchEvent, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import type { CardLanguage } from "@/lib/cards"
import { cardQuery } from "@/lib/queries/cards"
import { CardDetailView } from "./card-detail-view"
import { DetailNavigation } from "./detail-navigation"

type CardDetailDialogProps = {
  printId: string | undefined
  language: CardLanguage
  // Print ids of the list the dialog was opened from (prev / next).
  ids: string[]
}

const TINTS: Record<string, string> = {
  Red: "rgb(220 38 38 / 0.35)",
  Green: "rgb(22 163 74 / 0.35)",
  Blue: "rgb(37 99 235 / 0.35)",
  Purple: "rgb(147 51 234 / 0.35)",
  Black: "rgb(161 161 170 / 0.2)",
  Yellow: "rgb(234 179 8 / 0.3)",
}

const tint = (colors: string[] | undefined) =>
  `radial-gradient(circle at 75% 40%, ${TINTS[colors?.[0] ?? ""] ?? "transparent"}, transparent 60%)`

const STEP_KEYS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }

// Pixels a finger must travel sideways for a swipe to change card.
const SWIPE_DISTANCE = 60

export const CardDetailDialog = ({
  printId,
  language,
  ids,
}: CardDetailDialogProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  // A language picked in the dialog only applies to the print it was picked on.
  const [override, setOverride] = useState<{
    printId: string
    lang: CardLanguage
  } | null>(null)
  const detailLanguage =
    override && override.printId === printId ? override.lang : language
  const { data: card } = useQuery({
    ...cardQuery(printId ?? "", detailLanguage),
    enabled: Boolean(printId),
  })
  const index = printId ? ids.indexOf(printId) : -1

  const open = (next: string | null) =>
    navigate({
      to: ".",
      search: (({ card: _card, ...prev }: Record<string, unknown>) =>
        next ? { ...prev, card: next } : prev) as never,
      resetScroll: false,
      viewTransition: true,
    })

  const step = (offset: number) => {
    const next = ids.at(index + offset)

    if (index + offset >= 0 && next) {
      void open(next)
    }
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const offset = STEP_KEYS[event.key]

    if (offset) {
      step(offset)
    }
  }

  // Touch screens: a horizontal swipe steps like the arrow keys. A mostly
  // vertical gesture is a scroll and is left alone.
  const swipeStart = useRef<{ x: number; y: number } | null>(null)

  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches.item(0)

    swipeStart.current =
      event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
  }

  const onTouchEnd = (event: TouchEvent) => {
    const start = swipeStart.current
    const touch = event.changedTouches.item(0)

    swipeStart.current = null

    if (!start) {
      return
    }

    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y

    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > 2 * Math.abs(dy)) {
      step(dx < 0 ? 1 : -1)
    }
  }

  return (
    <DialogPrimitive.Root
      open={Boolean(printId)}
      onOpenChange={(isOpen) => !isOpen && void open(null)}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <DialogPrimitive.Popup
          // Phones: room for the close button above and the arrows below.
          className="fixed inset-0 z-50 overflow-y-auto px-4 pt-16 pb-24 text-white outline-none sm:px-20 md:py-12"
          style={{ background: tint(card?.colors) }}
          onKeyDown={onKeyDown}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          data-testid="card-detail"
        >
          <DialogPrimitive.Title className="sr-only">
            {card?.localization?.name ?? t("detail.title")}
          </DialogPrimitive.Title>
          <DialogPrimitive.Close
            className="fixed top-4 right-4 z-50 rounded-xl border border-white/15 bg-white/5 p-2.5 hover:bg-white/15"
            aria-label={t("detail.close")}
          >
            <XIcon className="size-5" />
          </DialogPrimitive.Close>
          <DetailNavigation index={index} total={ids.length} onStep={step} />
          <div className="mx-auto flex min-h-full max-w-5xl items-center">
            {card ? (
              <CardDetailView
                card={card}
                language={detailLanguage}
                onLanguageChange={(lang) =>
                  printId && setOverride({ printId, lang })
                }
              />
            ) : null}
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
