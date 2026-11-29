import { LoaderCircleIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  LIST_IMAGE_SECTIONS,
  type ListImageSection,
  type ListImageTheme,
} from "@/lib/list-image/types"
import type { ListImage } from "./use-list-image"

// Clearly on / off, like the collection view pills.
const PRESSED =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground/90"

const isSection = (value: string): value is ListImageSection =>
  LIST_IMAGE_SECTIONS.includes(value as ListImageSection)

const Field = ({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-muted-foreground text-xs font-bold uppercase">
      {label}
    </span>
    {children}
  </div>
)

// Sections to include (any combination) and the theme of the image.
export const ListImageOptions = ({
  sections,
  onSectionsChange,
  theme,
  onThemeChange,
}: {
  sections: ListImageSection[]
  onSectionsChange: (sections: ListImageSection[]) => void
  theme: ListImageTheme
  onThemeChange: (theme: ListImageTheme) => void
}) => {
  const { t } = useTranslation()

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <Field label={t("listImage.content")}>
        <ToggleGroup
          multiple
          variant="outline"
          size="sm"
          value={sections}
          onValueChange={(value) => onSectionsChange(value.filter(isSection))}
        >
          {LIST_IMAGE_SECTIONS.map((section) => (
            <ToggleGroupItem
              key={section}
              className={PRESSED}
              value={section}
              data-testid={`list-image-section-${section}`}
            >
              {t(`listImage.toggles.${section}`)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>
      <Field label={t("theme.label")}>
        <ToggleGroup
          variant="outline"
          size="sm"
          value={[theme]}
          onValueChange={([value]) => {
            if (value === "dark" || value === "light") {
              onThemeChange(value)
            }
          }}
        >
          <ToggleGroupItem
            value="dark"
            className={PRESSED}
            data-testid="list-image-dark"
          >
            {t("theme.dark")}
          </ToggleGroupItem>
          <ToggleGroupItem
            value="light"
            className={PRESSED}
            data-testid="list-image-light"
          >
            {t("theme.light")}
          </ToggleGroupItem>
        </ToggleGroup>
      </Field>
    </div>
  )
}

const PreviewContent = ({
  image,
  hasSections,
}: {
  image: ListImage
  hasSections: boolean
}) => {
  const { t } = useTranslation()

  if (!hasSections) {
    return (
      <p className="text-muted-foreground p-6 text-center">
        {t("listImage.pickSection")}
      </p>
    )
  }

  if (image.status === "ready") {
    return (
      <img
        src={image.url}
        alt={t("listImage.preview")}
        className="w-full"
        data-testid="list-image-preview"
      />
    )
  }

  if (image.status === "error") {
    return (
      <p className="text-destructive p-6 text-center">
        {t("listImage.failed")}
      </p>
    )
  }

  return (
    <LoaderCircleIcon className="text-muted-foreground size-8 animate-spin" />
  )
}

export const ListImagePreview = (props: {
  image: ListImage
  hasSections: boolean
}) => (
  <div className="bg-muted grid min-h-64 place-items-center overflow-hidden rounded-lg">
    <PreviewContent {...props} />
  </div>
)
