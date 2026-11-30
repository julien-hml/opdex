import { Link } from "@tanstack/react-router"
import { LogOutIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useCatalogRefresh } from "@/hooks/use-catalog-refresh"
import { useMe, useSignOut } from "@/hooks/use-me"
import { RefreshCatalogItem } from "./refresh-catalog-item"

export const UserMenu = () => {
  const { t } = useTranslation()
  const me = useMe()
  const signOut = useSignOut()
  const refresh = useCatalogRefresh(Boolean(me?.isAdmin))

  if (!me) {
    return (
      <Button
        size="sm"
        nativeButton={false}
        render={<Link to="/sign-in" />}
        data-testid="sign-in"
      >
        {t("auth.signIn")}
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label={me.name}
            data-testid="user-menu"
          />
        }
      >
        <Avatar className="size-8">
          {me.image ? <AvatarImage src={me.image} alt="" /> : null}
          <AvatarFallback>{me.name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">{me.name}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {me.isAdmin ? (
          <>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {t("admin.title")}
              </DropdownMenuLabel>
              {(["all", "cards", "prices"] as const).map((scope) => (
                <RefreshCatalogItem
                  key={scope}
                  scope={scope}
                  refresh={refresh}
                  onStart={refresh.start}
                />
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
          </>
        ) : null}
        <DropdownMenuItem onClick={() => void signOut()}>
          <LogOutIcon className="size-4" />
          {t("auth.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
