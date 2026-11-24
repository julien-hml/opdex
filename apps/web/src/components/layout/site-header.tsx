import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { LanguageSwitcher } from "./language-switcher"
import { ThemeToggle } from "./theme-toggle"
import { UserMenu } from "./user-menu"

const NAV_LINKS = [
  { to: "/", key: "nav.home", exact: true },
  { to: "/cards", key: "nav.cards", exact: false },
  { to: "/sets", key: "nav.sets", exact: false },
  { to: "/collection", key: "nav.collection", exact: false },
] as const

export const SiteHeader = () => {
  const { t } = useTranslation()

  return (
    <header className="bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
      <div className="container mx-auto flex h-14 items-center gap-6 px-4">
        <Link
          to="/"
          className="font-heading text-xl font-black tracking-tight uppercase italic"
        >
          OP<span className="text-primary">dex</span>
        </Link>
        <nav className="flex items-center gap-1">
          {NAV_LINKS.map(({ to, key, exact }) => (
            <Link
              key={to}
              to={to}
              className="text-muted-foreground hover:text-foreground data-[status=active]:bg-accent data-[status=active]:text-foreground rounded-md px-3 py-1.5 text-sm font-bold tracking-wide uppercase transition-colors"
              activeOptions={{ exact }}
            >
              {t(key)}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  )
}
