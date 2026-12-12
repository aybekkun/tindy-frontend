import { cn } from "cn"
import { Check, Globe } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTranslation } from "@/hooks/use-translation"
import { LANG_OPTIONS } from "@/lib/i18n"

export function LanguageSwitcher({ className }: { className?: string }) {
  const { t, currentLang, changeLanguage } = useTranslation()
  const activeOption =
    LANG_OPTIONS.find((item) => item.code === currentLang) ?? LANG_OPTIONS[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={t("lang.switch")}
          title={t("lang.switch")}
          className={cn(
            "h-9 gap-1.5 px-2.5 text-muted-foreground hover:text-foreground",
            className
          )}
        >
          <Globe className="size-4 shrink-0" />
          <span className="font-mono text-xs font-medium tracking-wide uppercase">
            {activeOption.shortLabel}
          </span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-48 rounded-2xl p-1.5">
        <DropdownMenuLabel className="px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
          {t("lang.label")}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {LANG_OPTIONS.map((option) => {
          const isActive = option.code === currentLang
          return (
            <DropdownMenuItem
              key={option.code}
              onClick={() => {
                void changeLanguage(option.code)
              }}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2"
            >
              <span className="flex items-center gap-2.5">
                <span className="inline-flex w-7 items-center justify-center rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground">
                  {option.shortLabel}
                </span>
                <span className="text-sm font-medium">{option.nativeName}</span>
              </span>
              {isActive ? (
                <Check className="size-4 shrink-0 text-primary" />
              ) : null}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
