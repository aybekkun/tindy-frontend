import type { ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { ArrowLeft, Moon, Sun } from "lucide-react"

import { useAccessibility } from "@/components/accessibility-provider"
import { DitherField } from "@/components/magicui/dither-field"
import { AccessibilityMenu } from "@/components/shared/accessibility-menu"
import { LanguageSwitcher } from "@/components/shared/language-switcher"
import { Logo } from "@/components/shared/logo"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"

interface AuthWrapperProps {
  heading: string
  description?: string
  children: ReactNode
}

export function AuthWrapper({
  heading,
  description,
  children,
}: AuthWrapperProps) {
  const { t } = useTranslation()
  const { settings } = useAccessibility()
  const { theme, setTheme } = useTheme()

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  return (
    <DitherField
      pattern="horizon"
      color="var(--primary)"
      dotSize={2}
      intensity={0.55}
      speed={settings.reduceMotion ? 0 : 0.85}
      interactive={!settings.reduceMotion}
      className="flex min-h-svh flex-col bg-background"
    >
      <header className="page-container flex h-14 items-center justify-between gap-2 sm:h-16">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-lg font-display text-lg font-semibold tracking-tight"
        >
          <Logo className="h-7 w-auto" />
          {t("common.brand")}
        </Link>
        <div className="flex items-center gap-1.5">
          <LanguageSwitcher />
          <AccessibilityMenu />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={t("common.toggleTheme")}
            className="text-muted-foreground hover:text-foreground"
          >
            {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            {t("common.toHome")}
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        className="flex flex-1 flex-col items-center justify-center px-3.5 py-8 sm:px-4 sm:py-14"
      >
        <div className="w-full max-w-[440px]">
          <div className="text-center">
            <h1 className="font-display text-[1.75rem] leading-[1.1] font-medium tracking-[-0.035em] sm:text-[clamp(2rem,1.5rem+2vw,2.75rem)] sm:leading-[1.08]">
              {heading}
            </h1>
            {description && (
              <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:text-[15px]">
                {description}
              </p>
            )}
          </div>

          <div className="mt-6 rounded-2xl border border-border bg-popover p-4 shadow-panel sm:mt-8 sm:rounded-3xl sm:p-7">
            {children}
          </div>
        </div>
      </main>

      <footer className="pb-6 text-center text-xs text-muted-foreground">
        Tindy © {new Date().getFullYear()}
      </footer>
    </DitherField>
  )
}
