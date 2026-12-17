import { BookOpen, FileText, Layers } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { BookletPrinterCopy } from "@/features/tools/booklet-printer/i18n"
import type {
  BookletCalculationResult,
  BookletConfig,
  BookletMode,
  LayoutKind,
  PagesPerSide,
} from "@/features/tools/booklet-printer/types/booklet"
import {
  getEffectiveLayoutKind,
  getSignatureSizeOptions,
  MAX_BOOKLET_PAGES,
  normalizeSignatureSize,
  PAGE_COUNT_PRESETS,
  PAGES_PER_SIDE_OPTIONS,
} from "@/features/tools/booklet-printer/utils/imposition"
import { cn } from "@/lib/utils"

interface BookletControlsProps {
  config: BookletConfig
  plan: BookletCalculationResult
  onChange: (next: BookletConfig) => void
  copy: BookletPrinterCopy
}

function parsePageInput(raw: string): number {
  const trimmed = raw.trim()
  if (trimmed === "") return 0
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? Math.trunc(parsed) : 0
}

function getLayoutDescription(
  pagesPerSide: PagesPerSide,
  effectiveLayout: LayoutKind,
  descriptions: BookletPrinterCopy["controls"]["layoutDescriptions"]
): string {
  if (pagesPerSide === 1) return descriptions.p1
  if (pagesPerSide === 2 && effectiveLayout === "booklet") {
    return descriptions.p2Booklet
  }
  if (pagesPerSide === 2) return descriptions.p2Standard
  if (effectiveLayout === "booklet") return descriptions.p4Booklet
  return descriptions.p4Standard
}

export function BookletControls({
  config,
  plan,
  onChange,
  copy,
}: BookletControlsProps) {
  const totalInputValue = config.totalPages > 0 ? String(config.totalPages) : ""
  const startInputValue = config.startPage > 0 ? String(config.startPage) : ""
  const endInputValue = config.endPage > 0 ? String(config.endPage) : ""

  const effectiveLayout = getEffectiveLayoutKind(
    config.pagesPerSide,
    config.layoutKind
  )
  const signatureOptions = getSignatureSizeOptions(config.pagesPerSide)
  const activeSignatureSize = normalizeSignatureSize(
    config.pagesPerSide,
    config.signatureSize
  )
  const pagesPerSheet = config.pagesPerSide * 2

  const signatureHintThreshold = config.pagesPerSide === 4 ? 64 : 48
  const showSignatureHint =
    effectiveLayout === "booklet" &&
    config.mode === "single" &&
    plan.ok &&
    plan.rawPageCount > signatureHintThreshold

  const handlePagesPerSideSelect = (nextPps: PagesPerSide) => {
    if (nextPps === config.pagesPerSide) return

    if (nextPps === 1) {
      onChange({
        ...config,
        pagesPerSide: 1,
        layoutKind: "standard",
        mode: "single",
      })
      return
    }

    const nextLayout =
      config.pagesPerSide === 1 ? "booklet" : config.layoutKind
    const nextSigSize = normalizeSignatureSize(nextPps, config.signatureSize)

    onChange({
      ...config,
      pagesPerSide: nextPps,
      layoutKind: nextLayout,
      signatureSize: nextSigSize,
    })
  }

  return (
    <aside
      aria-label={copy.controls.asideAria}
      className="space-y-6 rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)] sm:p-6 lg:sticky lg:top-24"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-foreground">
            {copy.controls.formatHeading}
          </h2>
          <span className="inline-flex items-center rounded-full bg-brand-soft px-3 py-0.5 text-xs font-medium whitespace-nowrap text-brand">
            {config.pagesPerSide === 1
              ? copy.controls.formatBadges.sheetA4
              : effectiveLayout === "booklet"
                ? config.pagesPerSide === 4
                  ? copy.controls.formatBadges.miniA6
                  : copy.controls.formatBadges.bookletA5
                : copy.controls.formatBadges.perSide(config.pagesPerSide)}
          </span>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-foreground">
            {copy.controls.pagesPerSideLabel}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {PAGES_PER_SIDE_OPTIONS.map((pps) => {
              const isSelected = config.pagesPerSide === pps
              const meta = copy.controls.pagesPerSideMeta[pps]
              return (
                <button
                  key={pps}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handlePagesPerSideSelect(pps)}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center rounded-2xl border px-2 py-2 text-center transition-colors",
                    isSelected
                      ? "border-brand bg-brand-soft text-brand"
                      : "border-border bg-secondary/70 text-foreground hover:border-brand/50 hover:bg-secondary"
                  )}
                >
                  <span className="text-sm font-semibold whitespace-nowrap">
                    {meta.title}
                  </span>
                  <span className="text-xs whitespace-nowrap opacity-85">
                    {meta.subtitle}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {config.pagesPerSide !== 1 ? (
          <div className="space-y-2">
            <span className="block text-sm font-medium text-foreground">
              {copy.controls.layoutTypeLabel}
            </span>
            <Tabs
              value={config.layoutKind}
              onValueChange={(value) => {
                const nextLayout = value as LayoutKind
                onChange({
                  ...config,
                  layoutKind: nextLayout,
                  mode: nextLayout === "standard" ? "single" : config.mode,
                })
              }}
            >
              <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-2xl border border-border bg-secondary/70 p-1">
                <TabsTrigger
                  value="booklet"
                  className="min-h-10 gap-1.5 rounded-xl text-sm font-medium whitespace-nowrap"
                >
                  <BookOpen className="size-4" aria-hidden="true" />
                  <span>{copy.controls.layoutBooklet}</span>
                </TabsTrigger>
                <TabsTrigger
                  value="standard"
                  className="min-h-10 gap-1.5 rounded-xl text-sm font-medium whitespace-nowrap"
                >
                  <FileText className="size-4" aria-hidden="true" />
                  <span>{copy.controls.layoutStandard}</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        ) : null}

        <p className="rounded-2xl bg-secondary/60 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
          {getLayoutDescription(
            config.pagesPerSide,
            effectiveLayout,
            copy.controls.layoutDescriptions
          )}
        </p>
      </div>

      <div className="space-y-4 border-t border-border pt-5">
        <h3 className="font-display text-base font-semibold text-foreground">
          {copy.controls.docParamsHeading}
        </h3>

        {!config.useCustomRange ? (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label
                htmlFor="booklet-total-pages"
                className="text-sm font-medium text-foreground"
              >
                {copy.controls.totalPagesLabel}
              </Label>
              <Input
                id="booklet-total-pages"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_BOOKLET_PAGES}
                placeholder={copy.controls.totalPagesPlaceholder}
                value={totalInputValue}
                onChange={(e) =>
                  onChange({
                    ...config,
                    totalPages: parsePageInput(e.target.value),
                  })
                }
                className="h-11 rounded-xl bg-background font-mono text-base"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs text-muted-foreground">
                {copy.controls.quickVolumeLabel}
              </span>
              <div className="grid grid-cols-4 gap-2">
                {PAGE_COUNT_PRESETS.map((preset) => {
                  const isSelected = config.totalPages === preset
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...config,
                          totalPages: preset,
                        })
                      }
                      className={cn(
                        "min-h-10 rounded-xl border px-2 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm",
                        isSelected
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-border bg-secondary/70 text-foreground hover:border-brand/50 hover:bg-secondary"
                      )}
                    >
                      <span className="font-mono">{preset}</span>{" "}
                      <span className="font-normal">
                        {copy.controls.pagesShort}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label
                htmlFor="booklet-start-page"
                className="text-sm font-medium text-foreground"
              >
                {copy.controls.startPageLabel}
              </Label>
              <Input
                id="booklet-start-page"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_BOOKLET_PAGES}
                value={startInputValue}
                onChange={(e) =>
                  onChange({
                    ...config,
                    startPage: parsePageInput(e.target.value),
                  })
                }
                className="h-11 rounded-xl bg-background font-mono text-base"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="booklet-end-page"
                className="text-sm font-medium text-foreground"
              >
                {copy.controls.endPageLabel}
              </Label>
              <Input
                id="booklet-end-page"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_BOOKLET_PAGES}
                value={endInputValue}
                onChange={(e) =>
                  onChange({
                    ...config,
                    endPage: parsePageInput(e.target.value),
                  })
                }
                className="h-11 rounded-xl bg-background font-mono text-base"
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-secondary/50 px-3.5 py-3">
          <div className="space-y-0.5">
            <Label
              htmlFor="booklet-custom-range-switch"
              className="cursor-pointer text-sm font-medium text-foreground"
            >
              {copy.controls.customRangeTitle}
            </Label>
            <p className="text-xs text-muted-foreground">
              {copy.controls.customRangeSubtitle}
            </p>
          </div>
          <Switch
            id="booklet-custom-range-switch"
            checked={config.useCustomRange}
            onCheckedChange={(checked) => {
              if (checked) {
                const safeEnd =
                  config.totalPages > 0 ? config.totalPages : config.endPage
                onChange({
                  ...config,
                  useCustomRange: true,
                  startPage: config.startPage >= 1 ? config.startPage : 1,
                  endPage: safeEnd >= 1 ? safeEnd : 16,
                })
              } else {
                const derivedTotal =
                  config.endPage >= config.startPage && config.startPage >= 1
                    ? config.endPage - config.startPage + 1
                    : config.totalPages
                onChange({
                  ...config,
                  useCustomRange: false,
                  totalPages: derivedTotal >= 1 ? derivedTotal : 16,
                })
              }
            }}
          />
        </div>
      </div>

      {effectiveLayout === "booklet" ? (
        <div className="space-y-3 border-t border-border pt-5">
          <span className="block text-sm font-medium text-foreground">
            {copy.controls.assemblyLabel}
          </span>

          <Tabs
            value={config.mode}
            onValueChange={(value) =>
              onChange({ ...config, mode: value as BookletMode })
            }
          >
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-2xl border border-border bg-secondary/70 p-1">
              <TabsTrigger
                value="single"
                className="min-h-10 gap-1.5 rounded-xl text-sm font-medium whitespace-nowrap"
              >
                <BookOpen className="size-4" aria-hidden="true" />
                <span>{copy.controls.modeSingle}</span>
              </TabsTrigger>
              <TabsTrigger
                value="signatures"
                className="min-h-10 gap-1.5 rounded-xl text-sm font-medium whitespace-nowrap"
              >
                <Layers className="size-4" aria-hidden="true" />
                <span>{copy.controls.modeSignatures}</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {config.mode === "signatures" ? (
            <div className="space-y-2 pt-1">
              <span className="block text-xs text-muted-foreground">
                {copy.controls.signatureSizeHint(pagesPerSheet)}
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {signatureOptions.map((size) => {
                  const isSelected = activeSignatureSize === size
                  const sheetsCount = size / pagesPerSheet
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...config,
                          signatureSize: size,
                        })
                      }
                      className={cn(
                        "flex min-h-12 flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition-colors",
                        isSelected
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-border bg-secondary/70 text-foreground hover:border-brand/50 hover:bg-secondary"
                      )}
                    >
                      <span className="text-sm font-semibold whitespace-nowrap">
                        <span className="font-mono">{size}</span>{" "}
                        {copy.controls.pagesShort}
                      </span>
                      <span className="text-xs whitespace-nowrap opacity-80">
                        {copy.controls.sheetsShort(sheetsCount)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}

          {showSignatureHint ? (
            <div className="space-y-2.5 rounded-2xl border border-border bg-secondary/50 p-3.5 text-sm">
              <p className="leading-relaxed text-muted-foreground">
                {copy.controls.signatureRecommendText(plan.rawPageCount)}
              </p>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() =>
                  onChange({
                    ...config,
                    mode: "signatures",
                    signatureSize: 32,
                  })
                }
              >
                {copy.controls.signatureRecommendBtn}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-3 border-t border-border pt-5">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <Label
              htmlFor="booklet-reverse-back-switch"
              className="cursor-pointer text-sm font-medium text-foreground"
            >
              {copy.controls.reverseBackTitle}
            </Label>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {copy.controls.reverseBackSubtitle}
            </p>
          </div>
          <Switch
            id="booklet-reverse-back-switch"
            checked={config.reverseBackPass}
            onCheckedChange={(checked) =>
              onChange({ ...config, reverseBackPass: checked })
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 border-t border-border pt-5">
        <div className="space-y-1">
          <span className="block text-xs text-muted-foreground">
            {copy.controls.statSheetsA4}
          </span>
          <span className="block font-mono text-2xl font-bold text-foreground">
            {plan.ok ? plan.totalSheets : 0}
          </span>
        </div>

        <div className="space-y-1">
          <span className="block text-xs text-muted-foreground">
            {effectiveLayout === "booklet"
              ? copy.controls.statSignatures
              : copy.controls.statPagesPerSheet}
          </span>
          <span className="block font-mono text-2xl font-bold text-foreground">
            {plan.ok
              ? effectiveLayout === "booklet"
                ? plan.signatures.length
                : plan.pagesPerSheet
              : 0}
          </span>
        </div>

        <div className="space-y-1">
          <span className="block text-xs text-muted-foreground">
            {copy.controls.statBlankPages}
          </span>
          <span className="block font-mono text-2xl font-bold text-foreground">
            {plan.ok ? plan.totalBlankPages : 0}
          </span>
        </div>
      </div>
    </aside>
  )
}
