import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { usePreferences } from "@/hooks/use-preferences"
import { THEMES, isTheme } from "@/lib/theme"

const ICONS = { light: SunIcon, dark: MoonIcon, system: MonitorIcon }

export const ThemeToggle = () => {
  const { t } = useTranslation()
  const { theme, setTheme } = usePreferences()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("theme.label")}
            data-testid="theme-toggle"
          />
        }
      >
        <SunIcon className="size-4 dark:hidden" />
        <MoonIcon className="hidden size-4 dark:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={theme}
          onValueChange={(value) => {
            if (isTheme(value)) {
              void setTheme(value)
            }
          }}
        >
          {THEMES.map((option) => {
            const Icon = ICONS[option]

            return (
              <DropdownMenuRadioItem key={option} value={option}>
                <Icon className="size-4" />
                {t(`theme.${option}`)}
              </DropdownMenuRadioItem>
            )
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
