import * as React from "react"
import { CheckSquareIcon, MoonIcon, SunIcon } from "lucide-react"

import { LanguageSwitcher } from "@/components/shared/language-switcher"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"

type AuthLayoutProps = {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-center bg-muted/40 px-4 py-12 sm:px-6 lg:px-8">
      <div className="absolute top-4 right-4 flex items-center gap-1.5">
        <LanguageSwitcher />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          aria-label={t("common.toggleTheme")}
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </Button>
      </div>

      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <CheckSquareIcon className="size-5" />
          </div>
          <span className="text-lg font-semibold tracking-tight">Tindy</span>
        </div>

        {children}
      </div>
    </div>
  )
}
