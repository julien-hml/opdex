import { DownloadIcon, ImageIcon } from "lucide-react"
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
import type { CardLanguage } from "@/lib/cards"
import type { ListImageSection, ListImageTheme } from "@/lib/list-image/types"
import { ListImageOptions, ListImagePreview } from "./list-image-options"
import { type ListImage, useListImage } from "./use-list-image"

const DownloadButton = ({ image }: { image: ListImage }) => {
  const { t } = useTranslation()
  const label = (
    <>
      <DownloadIcon className="size-4" />
      {t("listImage.download")}
    </>
  )

  return image.status === "ready" ? (
    <Button
      nativeButton={false}
      render={
        <a
          href={image.url}
          download={image.fileName}
          data-testid="list-image-download"
        />
      }
    >
      {label}
    </Button>
  ) : (
    <Button disabled>{label}</Button>
  )
}

// "Generate an image of my list": picks the sections and the theme, previews
// The PNG and downloads it. One set (set page) or every set (collection).
export const ListImageButton = ({
  lang,
  setCode = null,
  variant = "outline",
}: {
  lang: CardLanguage
  setCode?: string | null
  variant?: "outline" | "default"
}) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState<ListImageTheme>("dark")
  const [sections, setSections] = useState<ListImageSection[]>([
    "wanted",
    "duplicates",
  ])
  const image = useListImage({ lang, setCode, theme, sections }, open)

  return (
    <>
      <Button
        variant={variant}
        onClick={() => setOpen(true)}
        data-testid="list-image-open"
      >
        <ImageIcon className="size-4" />
        {t("listImage.open")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl"
          data-testid="list-image-dialog"
        >
          <DialogHeader>
            <DialogTitle>{t("listImage.title")}</DialogTitle>
            <DialogDescription>
              {setCode
                ? t("listImage.descriptionSet", { code: setCode })
                : t("listImage.descriptionAll")}
            </DialogDescription>
          </DialogHeader>
          <ListImageOptions
            sections={sections}
            onSectionsChange={setSections}
            theme={theme}
            onThemeChange={setTheme}
          />
          <ListImagePreview image={image} hasSections={sections.length > 0} />
          <DownloadButton image={image} />
        </DialogContent>
      </Dialog>
    </>
  )
}
