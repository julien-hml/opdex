import { Link } from "@tanstack/react-router"
import { MenuIcon } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useMe } from "@/hooks/use-me"
import { LanguageSwitcher } from "./language-switcher"
import { ThemeToggle } from "./theme-toggle"
import { UserMenu } from "./user-menu"

const NAV_LINKS = [
  { to: "/", key: "nav.home", exact: true },
  { to: "/cards", key: "nav.cards", exact: false },
  { to: "/sets", key: "nav.sets", exact: false },
  { to: "/collection", key: "nav.collection", exact: false },
  { to: "/scan", key: "nav.scan", exact: false, signedIn: true },
] as const

const Logo = ({ onClick }: { onClick?: () => void }) => (
  <Link
    to="/"
    onClick={onClick}
    className="font-heading shrink-0 text-xl font-black tracking-tight uppercase italic"
  >
    OP<span className="text-primary">dex</span>
  </Link>
)

const NavLinks = ({
  className,
  onNavigate,
}: {
  className?: string
  onNavigate?: () => void
}) => {
  const { t } = useTranslation()
  const me = useMe()
  // The scanner adds to a collection: signed-in users only.
  const links = NAV_LINKS.filter((link) => !("signedIn" in link) || me !== null)

  return (
    <nav className={className}>
      {links.map(({ to, key, exact }) => (
        <Link
          key={to}
          to={to}
          onClick={onNavigate}
          className="text-muted-foreground hover:text-foreground data-[status=active]:bg-accent data-[status=active]:text-foreground rounded-md px-3 py-1.5 text-sm font-bold tracking-wide whitespace-nowrap uppercase transition-colors"
          activeOptions={{ exact }}
        >
          {t(key)}
        </Link>
      ))}
    </nav>
  )
}

// Phones and tablets: the links move to a drawer behind a menu button.
const MobileNav = () => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="-ml-2 lg:hidden"
            aria-label={t("nav.menu")}
            data-testid="nav-menu"
          />
        }
      >
        <MenuIcon className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" className="w-72 gap-6 p-4 pt-5">
        <SheetTitle>
          <Logo onClick={close} />
        </SheetTitle>
        <NavLinks
          className="flex flex-col gap-1 [&>a]:py-3 [&>a]:text-base"
          onNavigate={close}
        />
      </SheetContent>
    </Sheet>
  )
}

export const SiteHeader = () => (
  <header className="bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
    <div className="container mx-auto flex h-14 items-center gap-2 px-4 lg:gap-6">
      <MobileNav />
      <Logo />
      <NavLinks className="hidden items-center gap-1 lg:flex" />
      <div className="ml-auto flex items-center gap-1">
        <LanguageSwitcher />
        <ThemeToggle />
        <UserMenu />
      </div>
    </div>
  </header>
)
