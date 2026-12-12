import type { ReactNode } from "react"
import { Link, useRouterState } from "@tanstack/react-router"
import { cn } from "cn"
import { Award, BookOpen, Shield, User as UserIcon } from "lucide-react"

import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useTranslation } from "@/hooks/use-translation"
import type { User } from "@/types/api"
import { formatPhone } from "@/utils/format"

export function AccountShell({
  user,
  children,
}: {
  user: User
  children: ReactNode
}) {
  const { t } = useTranslation()
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  const navItems = [
    {
      to: "/account" as const,
      label: t("account.nav.learning"),
      icon: BookOpen,
      exact: true,
    },
    {
      to: "/account/certificates" as const,
      label: t("account.nav.certificates"),
      icon: Award,
      exact: false,
    },
    {
      to: "/account/settings" as const,
      label: t("account.nav.profileTheme"),
      icon: UserIcon,
      exact: false,
    },
    {
      to: "/account/sessions" as const,
      label: t("account.nav.sessions"),
      icon: Shield,
      exact: false,
    },
  ]

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-stone-100 dark:bg-background">
      <PublicHeader />

      <div className="page-container flex-1 py-6 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
          <aside className="min-w-0 space-y-4 lg:space-y-6">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-card sm:rounded-3xl sm:p-5">
              <UserAvatar
                fullName={user.fullName}
                phone={user.phone}
                avatarUrl={user.avatarUrl}
                size="md"
                className="shrink-0"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-base font-medium">
                  {user.fullName || t("common.studentFallback")}
                </p>
                <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                  {user.phone
                    ? formatPhone(user.phone)
                    : user.contactPhone
                      ? formatPhone(user.contactPhone)
                      : (user.email ?? "—")}
                </p>
              </div>
            </div>

            <nav
              aria-label={t("account.nav.aria")}
              className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0"
            >
              {navItems.map((item) => {
                const active = item.exact
                  ? pathname === item.to
                  : pathname.startsWith(item.to)
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      "flex shrink-0 items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors",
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

          <main id="main-content" className="min-w-0">
            {children}
          </main>
        </div>
      </div>

      <PublicFooter />
    </div>
  )
}
