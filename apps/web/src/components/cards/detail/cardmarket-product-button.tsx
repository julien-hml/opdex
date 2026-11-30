import type { CardDetail } from "@opdex/api"
import { ListIcon } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CardmarketProductChooser } from "./cardmarket-product-chooser"

// Admin only, in the price block: chooses the Cardmarket product the print is
// Priced from in the language's market (promos, reprints the automatic match
// Misses or gets wrong), kept for every later sync.
export const CardmarketProductButton = ({ card }: { card: CardDetail }) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="ghost"
        size="icon-xs"
        className="text-white/70 hover:bg-white/10 hover:text-white"
        aria-label={t("price.product.choose")}
        title={t("price.product.choose")}
        onClick={() => setOpen(true)}
        data-testid="choose-cardmarket-product"
      >
        <ListIcon />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
          data-testid="cardmarket-product-dialog"
        >
          <DialogHeader>
            <DialogTitle>{t("price.product.title")}</DialogTitle>
            <DialogDescription>
              {t("price.product.description", { id: card.officialId })}
            </DialogDescription>
          </DialogHeader>
          {open ? (
            <CardmarketProductChooser
              card={card}
              onDone={() => setOpen(false)}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}
