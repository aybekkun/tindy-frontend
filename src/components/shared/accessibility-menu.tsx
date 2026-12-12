import { cn } from "cn"
import { Eye, RotateCcw } from "lucide-react"

import {
  useAccessibility,
  type AccessibilityContrast,
  type AccessibilityFontScale,
} from "@/components/accessibility-provider"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Segmented } from "@/components/ui/segmented"
import { useTranslation } from "@/hooks/use-translation"

const SCALE_OPTIONS: Array<{
  label: string
  value: AccessibilityFontScale
}> = [
  { label: "100%", value: "100" },
  { label: "115%", value: "115" },
  { label: "130%", value: "130" },
]

export function AccessibilityMenu({ className }: { className?: string }) {
  const { t } = useTranslation()
  const { settings, updateSettings, resetSettings, hasCustomSettings } =
    useAccessibility()

  const contrastOptions: Array<{
    label: string
    value: AccessibilityContrast
  }> = [
    { label: t("a11y.contrastNormal"), value: "normal" },
    { label: t("a11y.contrastHigh"), value: "high" },
    { label: t("a11y.contrastMono"), value: "mono" },
  ]

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("a11y.title")}
          title={t("a11y.title")}
          className={cn(
            "relative text-muted-foreground hover:text-foreground",
            hasCustomSettings && "text-brand",
            className
          )}
        >
          <Eye className="size-4" />
          {hasCustomSettings && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary"
            />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-80 rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
          <div>
            <p className="font-display text-sm font-semibold">
              {t("a11y.title")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("a11y.subtitle")}
            </p>
          </div>
          {hasCustomSettings && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={resetSettings}
            >
              <RotateCcw className="size-3.5" />
              {t("common.reset")}
            </Button>
          )}
        </div>

        <div className="space-y-3.5">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {t("a11y.fontSize")}
            </span>
            <Segmented
              options={SCALE_OPTIONS}
              value={settings.fontScale}
              onChange={(fontScale) => updateSettings({ fontScale })}
              className="w-full justify-between [&>button]:flex-1"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {t("a11y.contrast")}
            </span>
            <Segmented
              options={contrastOptions}
              value={settings.contrast}
              onChange={(contrast) => updateSettings({ contrast })}
              className="w-full justify-between [&>button]:flex-1"
            />
          </div>

          <div className="space-y-2 border-t border-border pt-3">
            <A11ySwitchRow
              label={t("a11y.readableFont")}
              checked={settings.readableFont}
              onToggle={() =>
                updateSettings({ readableFont: !settings.readableFont })
              }
            />
            <A11ySwitchRow
              label={t("a11y.reduceMotion")}
              checked={settings.reduceMotion}
              onToggle={() =>
                updateSettings({ reduceMotion: !settings.reduceMotion })
              }
            />
            <A11ySwitchRow
              label={t("a11y.underlineLinks")}
              checked={settings.underlineLinks}
              onToggle={() =>
                updateSettings({ underlineLinks: !settings.underlineLinks })
              }
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function A11ySwitchRow({
  label,
  checked,
  onToggle,
}: {
  label: string
  checked: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition-colors hover:bg-secondary/70"
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors",
          checked
            ? "border-primary bg-primary"
            : "border-border bg-secondary"
        )}
      >
        <span
          className={cn(
            "inline-block size-3.5 rounded-full bg-background shadow-xs transition-transform",
            checked ? "translate-x-4" : "translate-x-0.5"
          )}
        />
      </span>
    </button>
  )
}
