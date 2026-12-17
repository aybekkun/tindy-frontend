import { useState } from "react"
import { Link, useNavigate, useRouterState } from "@tanstack/react-router"
import { useQueryClient } from "@tanstack/react-query"
import { cn } from "cn"
import {
  Award,
  BookOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  Wrench,
} from "lucide-react"

import { AccessibilityMenu } from "@/components/shared/accessibility-menu"
import { LanguageSwitcher } from "@/components/shared/language-switcher"
import { Logo } from "@/components/shared/logo"
import { UserAccountMenu } from "@/components/shared/user-account-menu"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useLogout } from "@/features/auth/api"
import { useTranslation } from "@/hooks/use-translation"
import { useAuthStore } from "@/stores/auth-store"
import { formatPhone } from "@/utils/format"

export function PublicHeader() {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { theme, setTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)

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

  const navItems: Array<{
    label: string
    to: "/" | "/courses" | "/tools" | "/account"
    preload?: false
  }> = [
    { label: t("header.home"), to: "/" },
    { label: t("header.courses"), to: "/courses" },
    { label: t("header.tools"), to: "/tools", preload: false },
    ...(user ? [{ label: t("header.account"), to: "/account" as const }] : []),
  ]

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark")
  }

  return (
    <header className="sticky inset-x-0 top-0 z-50 border-b border-border/70 bg-background/92 backdrop-blur-md">
      <div className="frame-container">
        <div className="flex h-16 items-center justify-between gap-4 px-1 sm:px-3">
          <div className="flex items-center gap-8">
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-lg font-display text-lg font-semibold tracking-tight"
            >
              <Logo className="h-7 w-auto" />
              <span>{t("common.brand")}</span>
            </Link>

            <nav
              aria-label={t("header.navAria")}
              className="hidden items-center gap-1 md:flex"
            >
              {navItems.map((item) => {
                const active =
                  item.to === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.to)
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    preload={item.preload}
                    className={cn(
                      "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher />
            <AccessibilityMenu />
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={t("common.toggleTheme")}
              className="text-muted-foreground hover:text-foreground"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>

            {user ? (
              <div className="hidden md:block">
                <UserAccountMenu user={user} showName />
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Button size="sm" asChild>
                  <Link to="/login">{t("common.login")}</Link>
                </Button>
              </div>
            )}

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label={t("header.openMenu")}
                >
                  {user ? (
                    <UserAvatar
                      fullName={user.fullName}
                      phone={user.phone}
                      avatarUrl={user.avatarUrl}
                      size="sm"
                    />
                  ) : (
                    <Menu className="size-5" />
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 p-6">
                <SheetHeader className="text-left">
                  <SheetTitle className="flex items-center gap-2 font-display">
                    <Logo className="h-6 w-auto" />
                    {t("common.brand")}
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    {t("header.platformNav")}
                  </SheetDescription>
                </SheetHeader>

                {user && (
                  <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border bg-secondary/50 p-3">
                    <UserAvatar
                      fullName={user.fullName}
                      phone={user.phone}
                      avatarUrl={user.avatarUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {user.fullName || t("common.studentFallback")}
                      </p>
                      <p className="truncate font-mono text-xs text-muted-foreground">
                        {user.phone ? formatPhone(user.phone) : (user.email ?? "—")}
                      </p>
                    </div>
                  </div>
                )}

                <nav className="mt-6 flex flex-col gap-2">
                  <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-secondary"
                  >
                    {t("header.home")}
                  </Link>
                  <Link
                    to="/courses"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-secondary"
                  >
                    <BookOpen className="size-4" />
                    {t("header.catalog")}
                  </Link>
                  <Link
                    to="/tools"
                    preload={false}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-secondary"
                  >
                    <Wrench className="size-4" />
                    {t("header.tools")}
                  </Link>
                  {user ? (
                    <>
                      <Link
                        to="/account"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-secondary"
                      >
                        <LayoutDashboard className="size-4" />
                        {t("header.myLearning")}
                      </Link>
                      <Link
                        to="/account/certificates"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-secondary"
                      >
                        <Award className="size-4" />
                        {t("header.certificates")}
                      </Link>
                      <Link
                        to="/account/settings"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-secondary"
                      >
                        <Settings className="size-4" />
                        {t("header.settings")}
                      </Link>
                      <Button
                        variant="outline"
                        className="mt-4 w-full text-destructive"
                        onClick={() => {
                          setMobileOpen(false)
                          logout.mutate()
                        }}
                      >
                        <LogOut className="size-4" />
                        {t("common.logout")}
                      </Button>
                    </>
                  ) : (
                    <Button
                      className="mt-4 w-full"
                      asChild
                      onClick={() => setMobileOpen(false)}
                    >
                      <Link to="/login">{t("common.login")}</Link>
                    </Button>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}
