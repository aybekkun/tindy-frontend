import { useQueryClient } from "@tanstack/react-query"
import { Link, useNavigate } from "@tanstack/react-router"
import {
  Award,
  ChevronsUpDown,
  LayoutDashboard,
  LogOut,
  Settings,
} from "lucide-react"

import { UserAvatar } from "@/components/shared/user-avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenuButton } from "@/components/ui/sidebar"
import { useLogout } from "@/features/auth/api"
import { useTranslation } from "@/hooks/use-translation"
import type { User } from "@/types/api"
import { formatPhone } from "@/utils/format"

interface UserAccountMenuProps {
  user: Pick<User, "fullName" | "phone" | "email" | "avatarUrl">
  showName?: boolean
  variant?: "avatar" | "name" | "sidebar"
}

export function UserAccountMenu({
  user,
  showName = false,
  variant,
}: UserAccountMenuProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const mode = variant ?? (showName ? "name" : "avatar")

  const logout = useLogout({
    onSuccess: () => {
      queryClient.clear()
      void navigate({ to: "/" })
    },
    onError: () => {
      queryClient.clear()
      void navigate({ to: "/" })
    },
  })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {mode === "sidebar" ? (
          <SidebarMenuButton
            size="lg"
            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <UserAvatar
              fullName={user.fullName}
              phone={user.phone}
              avatarUrl={user.avatarUrl}
              size="md"
              className="size-8 rounded-lg"
            />
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">
                {user.fullName || t("common.studentFallback")}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {user.phone ? formatPhone(user.phone) : (user.email ?? "—")}
              </span>
            </div>
            <ChevronsUpDown className="ml-auto size-4" />
          </SidebarMenuButton>
        ) : (
          <button
            type="button"
            aria-label={t("header.profileMenuAria")}
            className={
              mode === "name"
                ? "flex items-center gap-2.5 rounded-full border border-border bg-card py-1 pr-3 pl-1 text-sm transition-colors hover:border-foreground/20"
                : "flex items-center rounded-full border border-border bg-card p-0.5 transition-colors hover:border-foreground/20"
            }
          >
            <UserAvatar
              fullName={user.fullName}
              phone={user.phone}
              avatarUrl={user.avatarUrl}
              size="sm"
            />
            {mode === "name" && (
              <span className="max-w-36 truncate font-medium">
                {user.fullName ||
                  (user.phone ? formatPhone(user.phone) : user.email) ||
                  t("common.profileFallback")}
              </span>
            )}
          </button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        side={mode === "sidebar" ? "top" : "bottom"}
        sideOffset={4}
        className="w-56 rounded-2xl p-1.5"
      >
        <DropdownMenuLabel className="px-2.5 py-2 font-normal">
          <div className="flex items-center gap-2.5">
            <UserAvatar
              fullName={user.fullName}
              phone={user.phone}
              avatarUrl={user.avatarUrl}
              size="sm"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {user.fullName || t("common.studentFallback")}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.phone ? formatPhone(user.phone) : (user.email ?? "—")}
              </p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/account" className="cursor-pointer rounded-xl">
            <LayoutDashboard className="mr-2 size-4" />
            {t("header.myLearning")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            to="/account/certificates"
            className="cursor-pointer rounded-xl"
          >
            <Award className="mr-2 size-4" />
            {t("header.certificates")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/account/settings" className="cursor-pointer rounded-xl">
            <Settings className="mr-2 size-4" />
            {t("header.profileSettings")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => logout.mutate()}
          className="cursor-pointer rounded-xl text-destructive focus:text-destructive"
        >
          <LogOut className="mr-2 size-4" />
          {t("common.logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
