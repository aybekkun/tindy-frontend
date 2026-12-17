import * as React from "react"
import { Trash2, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import type { QrGeneratorCopy } from "@/features/tools/qr-generator/i18n"
import type {
  QrDotStyle,
  QrErrorCorrection,
  QrExportSize,
  QrStyleConfig,
} from "@/features/tools/qr-generator/types/qr"
import { QR_COLOR_PRESETS } from "@/features/tools/qr-generator/utils/qr-presets"
import { getHexContrastRatio } from "@/features/tools/qr-generator/utils/qr-renderer"
import { cn } from "@/lib/utils"

interface QrStyleControlsProps {
  style: QrStyleConfig
  onChange: (next: QrStyleConfig) => void
  copy: QrGeneratorCopy
}

const EC_OPTIONS: { value: QrErrorCorrection; label: string }[] = [
  { value: "L", label: "L (7%)" },
  { value: "M", label: "M (15%)" },
  { value: "Q", label: "Q (25%)" },
  { value: "H", label: "H (30%)" },
]

const SIZE_OPTIONS: QrExportSize[] = [512, 1024, 2048]

export function QrStyleControls({
  style,
  onChange,
  copy,
}: QrStyleControlsProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [logoError, setLogoError] = React.useState<string | null>(null)

  const contrast = getHexContrastRatio(style.fgColor, style.bgColor)
  const lowContrast = contrast !== null && contrast < 3

  function handleLogoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    setLogoError(null)
    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      setLogoError(copy.style.logoTooLarge)
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null
      if (!result) {
        setLogoError(copy.style.logoReadFailed)
        return
      }
      onChange({
        ...style,
        logoDataUrl: result,
        logoName: file.name,
        ecLevel: "H",
      })
    }
    reader.onerror = () => {
      setLogoError(copy.style.logoReadError)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-6 border-t border-border pt-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-foreground">
            {copy.style.heading}
          </h2>
          {contrast !== null ? (
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-mono text-xs font-medium",
                lowContrast
                  ? "bg-destructive-soft text-destructive"
                  : "bg-success-soft text-success"
              )}
            >
              {copy.style.contrastLabel(contrast.toFixed(1))}{" "}
              {lowContrast ? copy.style.contrastLow : copy.style.contrastGood}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {QR_COLOR_PRESETS.map((preset) => {
            const active =
              style.fgColor.toLowerCase() === preset.fgColor.toLowerCase() &&
              style.bgColor.toLowerCase() === preset.bgColor.toLowerCase()
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange({
                    ...style,
                    fgColor: preset.fgColor,
                    bgColor: preset.bgColor,
                  })
                }
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-secondary/70 text-foreground hover:border-brand/50 hover:bg-secondary"
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-3.5 rounded-full border border-black/15"
                  style={{ backgroundColor: preset.fgColor }}
                />
                <span>{copy.style.presets[preset.id]}</span>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="qr-fg-color" className="text-sm font-medium">
              {copy.style.fgColorLabel}
            </Label>
            <div className="flex items-center gap-2">
              <input
                id="qr-fg-color"
                type="color"
                value={style.fgColor}
                onChange={(e) =>
                  onChange({ ...style, fgColor: e.target.value })
                }
                aria-label={copy.style.fgColorAria}
                className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-input bg-background p-1"
              />
              <Input
                type="text"
                aria-label={copy.style.fgColorHexAria}
                value={style.fgColor}
                onChange={(e) =>
                  onChange({ ...style, fgColor: e.target.value })
                }
                className="h-11 rounded-xl bg-background font-mono"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="qr-bg-color" className="text-sm font-medium">
              {copy.style.bgColorLabel}
            </Label>
            <div className="flex items-center gap-2">
              <input
                id="qr-bg-color"
                type="color"
                value={style.bgColor}
                onChange={(e) =>
                  onChange({ ...style, bgColor: e.target.value })
                }
                aria-label={copy.style.bgColorAria}
                className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-input bg-background p-1"
              />
              <Input
                type="text"
                aria-label={copy.style.bgColorHexAria}
                value={style.bgColor}
                onChange={(e) =>
                  onChange({ ...style, bgColor: e.target.value })
                }
                className="h-11 rounded-xl bg-background font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="qr-dot-style" className="text-sm font-medium">
            {copy.style.dotStyleLabel}
          </Label>
          <Select
            value={style.dotStyle}
            onValueChange={(value) =>
              onChange({ ...style, dotStyle: value as QrDotStyle })
            }
          >
            <SelectTrigger
              id="qr-dot-style"
              className="h-11 w-full rounded-xl bg-background text-sm"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              position="popper"
              sideOffset={4}
              className="p-1 [&>[data-position=popper]]:h-auto"
            >
              <SelectItem value="square">{copy.style.dotSquare}</SelectItem>
              <SelectItem value="rounded">{copy.style.dotRounded}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="qr-ec-level" className="text-sm font-medium">
            {copy.style.ecLevelLabel}
          </Label>
          <Select
            value={style.ecLevel}
            onValueChange={(value) =>
              onChange({ ...style, ecLevel: value as QrErrorCorrection })
            }
          >
            <SelectTrigger
              id="qr-ec-level"
              className="h-11 w-full rounded-xl bg-background text-sm"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              position="popper"
              sideOffset={4}
              className="p-1 [&>[data-position=popper]]:h-auto"
            >
              {EC_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="qr-export-size" className="text-sm font-medium">
            {copy.style.exportSizeLabel}
          </Label>
          <Select
            value={String(style.exportSize)}
            onValueChange={(value) =>
              onChange({
                ...style,
                exportSize: Number(value) as QrExportSize,
              })
            }
          >
            <SelectTrigger
              id="qr-export-size"
              className="h-11 w-full rounded-xl bg-background text-sm"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              position="popper"
              sideOffset={4}
              className="p-1 [&>[data-position=popper]]:h-auto"
            >
              {SIZE_OPTIONS.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size} x {size} px
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <Label htmlFor="qr-margin-slider" className="font-medium">
            {copy.style.marginLabel}
          </Label>
          <span className="font-mono text-muted-foreground">
            {copy.style.marginUnits(style.margin)}
          </span>
        </div>
        <Slider
          id="qr-margin-slider"
          aria-label={copy.style.marginAria}
          min={1}
          max={6}
          step={1}
          value={[style.margin]}
          onValueChange={([val]) =>
            onChange({ ...style, margin: val ?? 2 })
          }
        />
      </div>

      <div className="space-y-3 rounded-2xl border border-border bg-secondary/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-foreground">
              {copy.style.logoTitle}
            </p>
            <p className="text-xs text-muted-foreground">
              {copy.style.logoSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              onChange={handleLogoUpload}
              className="sr-only"
              id="qr-logo-upload"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="size-4" aria-hidden="true" />
              <span>
                {style.logoDataUrl
                  ? copy.style.logoReplace
                  : copy.style.logoChoose}
              </span>
            </Button>

            {style.logoDataUrl ? (
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={copy.style.logoRemoveAria}
                onClick={() => {
                  if (fileInputRef.current) fileInputRef.current.value = ""
                  onChange({
                    ...style,
                    logoDataUrl: null,
                    logoName: null,
                  })
                }}
                className="text-destructive hover:border-destructive/50 hover:text-destructive"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </div>

        {style.logoDataUrl ? (
          <div className="space-y-2 border-t border-border pt-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="truncate">
                {copy.style.logoFileLabel(style.logoName ?? "")}
              </span>
              <span className="shrink-0 font-mono">
                {copy.style.logoSizeLabel(Math.round(style.logoSizeRatio * 100))}
              </span>
            </div>
            <Slider
              aria-label={copy.style.logoSizeAria}
              min={14}
              max={28}
              step={2}
              value={[Math.round(style.logoSizeRatio * 100)]}
              onValueChange={([pct]) =>
                onChange({ ...style, logoSizeRatio: (pct ?? 20) / 100 })
              }
            />
          </div>
        ) : null}

        {logoError ? (
          <p role="alert" className="text-xs text-destructive">
            {logoError}
          </p>
        ) : null}
      </div>
    </div>
  )
}
