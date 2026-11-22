import type { ReactNode } from "react"
import { Link, useRouterState } from "@tanstack/react-router"
import { cn } from "cn"
import { Award, BookOpen, Shield, User as UserIcon } from "lucide-react"

import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { UserAvatar } from "@/components/shared/user-avatar"
import type { User } from "@/types/api"
import { formatPhone } from "@/utils/format"

const NAV_ITEMS = [
  { to: "/account" as const, label: "Моё обучение", icon: BookOpen, exact: true },
  {
    to: "/account/certificates" as const,
    label: "Сертификаты",
    icon: Award,
    exact: false,
  },
  {
    to: "/account/settings" as const,
    label: "Профиль и тема",
    icon: UserIcon,
    exact: false,
  },
  {
    to: "/account/sessions" as const,
    label: "Сессии",
    icon: Shield,
    exact: false,
  },
]

export function AccountShell({
  user,
  children,
}: {
  user: User
  children: ReactNode
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <PublicHeader />

      <div className="page-container flex-1 py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
          <aside className="space-y-6">
            <div className="flex items-center gap-3 rounded-3xl border border-border bg-card p-5">
              <UserAvatar
                fullName={user.fullName}
                phone={user.phone}
                avatarUrl={user.avatarUrl}
                size="md"
                className="shrink-0"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-base font-medium">
                  {user.fullName || "Ученик Tindy"}
                </p>
                <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                  {formatPhone(user.phone)}
                </p>
              </div>
            </div>

            <nav aria-label="Меню кабинета" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = item.exact
                  ? pathname === item.to
                  : pathname.startsWith(item.to)
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-brand-soft text-brand"
                        : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                    )}
                  >
                    <item.icon className="size-4 shrink-0" />
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </aside>

          <main className="min-w-0">{children}</main>
        </div>
      </div>

      <PublicFooter />
    </div>
  )
}
