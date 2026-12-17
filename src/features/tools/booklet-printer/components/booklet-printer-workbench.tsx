import * as React from "react"
import { Link } from "@tanstack/react-router"
import { AlertTriangle, ArrowLeft, Info } from "lucide-react"

import { Button } from "@/components/ui/button"
import { BookletControls } from "@/features/tools/booklet-printer/components/booklet-controls"
import {
  BookletPrintPasses,
  type BookletProgressMap,
} from "@/features/tools/booklet-printer/components/booklet-print-passes"
import { BookletSeoGuide } from "@/features/tools/booklet-printer/components/booklet-seo-guide"
import { BookletSheetMap } from "@/features/tools/booklet-printer/components/booklet-sheet-map"
import { getBookletPrinterCopy } from "@/features/tools/booklet-printer/i18n"
import type {
  BookletConfig,
  PagesPerSide,
  SignatureSize,
} from "@/features/tools/booklet-printer/types/booklet"
import {
  ALL_SIGNATURE_SIZES,
  calculateBookletPlan,
  getEffectiveLayoutKind,
  MAX_BOOKLET_PAGES,
  normalizeSignatureSize,
  PAGES_PER_SIDE_OPTIONS,
} from "@/features/tools/booklet-printer/utils/imposition"
import { ToolTindyCta } from "@/features/tools/components/tool-tindy-cta"
import { getToolsCatalogCopy } from "@/features/tools/i18n/catalog"
import { useTranslation } from "@/hooks/use-translation"

const INITIAL_CONFIG: BookletConfig = {
  pagesPerSide: 2,
  layoutKind: "booklet",
  useCustomRange: false,
  totalPages: 16,
  startPage: 1,
  endPage: 16,
  mode: "single",
  signatureSize: 32,
  reverseBackPass: true,
}

const subscribeEmpty = () => () => {}
const getWindowSearch = () => window.location.search
const getServerSearch = () => ""

function parseInitialConfigFromSearch(search: string): BookletConfig | null {
  if (!search) return null
  const params = new URLSearchParams(search)
  const hasAny =
    params.has("pps") ||
    params.has("layout") ||
    params.has("pages") ||
    params.has("start") ||
    params.has("end") ||
    params.has("mode") ||
    params.has("sig") ||
    params.has("rev")

  if (!hasAny) return null

  const next: BookletConfig = { ...INITIAL_CONFIG }

  const ppsRaw = Number.parseInt(params.get("pps") ?? "", 10) as PagesPerSide
  if (PAGES_PER_SIDE_OPTIONS.includes(ppsRaw)) {
    next.pagesPerSide = ppsRaw
    if (ppsRaw === 1) {
      next.layoutKind = "standard"
    }
  }

  const layoutParam = params.get("layout")
  if (layoutParam === "booklet" || layoutParam === "standard") {
    next.layoutKind = getEffectiveLayoutKind(next.pagesPerSide, layoutParam)
  }

  const startRaw = Number.parseInt(params.get("start") ?? "", 10)
  const endRaw = Number.parseInt(params.get("end") ?? "", 10)
  const pagesRaw = Number.parseInt(params.get("pages") ?? "", 10)

  if (
    Number.isInteger(startRaw) &&
    Number.isInteger(endRaw) &&
    startRaw >= 1 &&
    endRaw >= startRaw &&
    endRaw - startRaw + 1 <= MAX_BOOKLET_PAGES
  ) {
    next.useCustomRange = true
    next.startPage = startRaw
    next.endPage = endRaw
    next.totalPages = endRaw - startRaw + 1
  } else if (
    Number.isInteger(pagesRaw) &&
    pagesRaw >= 1 &&
    pagesRaw <= MAX_BOOKLET_PAGES
  ) {
    next.useCustomRange = false
    next.totalPages = pagesRaw
    next.endPage = pagesRaw
  }

  const modeParam = params.get("mode")
  if (
    next.layoutKind === "booklet" &&
    (modeParam === "single" || modeParam === "signatures")
  ) {
    next.mode = modeParam
  }

  const sigRaw = Number.parseInt(params.get("sig") ?? "", 10) as SignatureSize
  if (ALL_SIGNATURE_SIZES.includes(sigRaw)) {
    next.signatureSize = normalizeSignatureSize(next.pagesPerSide, sigRaw)
  } else {
    next.signatureSize = normalizeSignatureSize(
      next.pagesPerSide,
      next.signatureSize
    )
  }

  const revParam = params.get("rev")
  if (revParam === "0") {
    next.reverseBackPass = false
  } else if (revParam === "1") {
    next.reverseBackPass = true
  }

  return next
}

function getStructureKey(cfg: BookletConfig): string {
  const start = cfg.useCustomRange ? cfg.startPage : 1
  const end = cfg.useCustomRange ? cfg.endPage : cfg.totalPages
  const effectiveLayout = getEffectiveLayoutKind(
    cfg.pagesPerSide,
    cfg.layoutKind
  )
  return `${cfg.pagesPerSide}-${effectiveLayout}-${start}-${end}-${cfg.mode}-${cfg.signatureSize}`
}

function syncConfigToUrl(cfg: BookletConfig) {
  if (typeof window === "undefined") return
  const params = new URLSearchParams()
  const effectiveLayout = getEffectiveLayoutKind(
    cfg.pagesPerSide,
    cfg.layoutKind
  )

  if (cfg.pagesPerSide !== 2) {
    params.set("pps", String(cfg.pagesPerSide))
  }

  const defaultLayoutForPps = cfg.pagesPerSide === 1 ? "standard" : "booklet"
  if (effectiveLayout !== defaultLayoutForPps) {
    params.set("layout", effectiveLayout)
  }

  if (cfg.useCustomRange) {
    if (cfg.startPage > 0) params.set("start", String(cfg.startPage))
    if (cfg.endPage > 0) params.set("end", String(cfg.endPage))
  } else if (cfg.totalPages > 0) {
    params.set("pages", String(cfg.totalPages))
  }

  if (effectiveLayout === "booklet" && cfg.mode !== "single") {
    params.set("mode", cfg.mode)
    params.set(
      "sig",
      String(normalizeSignatureSize(cfg.pagesPerSide, cfg.signatureSize))
    )
  }
  if (!cfg.reverseBackPass) {
    params.set("rev", "0")
  }

  const query = params.toString()
  const nextUrl = query
    ? `${window.location.pathname}?${query}`
    : window.location.pathname
  window.history.replaceState(null, "", nextUrl)
}

export function BookletPrinterWorkbench() {
  const { currentLang } = useTranslation()
  const catalogCopy = getToolsCatalogCopy(currentLang)
  const copy = getBookletPrinterCopy(currentLang)

  const initialSearch = React.useSyncExternalStore(
    subscribeEmpty,
    getWindowSearch,
    getServerSearch
  )
  const urlConfig = React.useMemo(
    () => parseInitialConfigFromSearch(initialSearch),
    [initialSearch]
  )

  const [userConfig, setUserConfig] = React.useState<BookletConfig | null>(null)
  const [activeSignatureIndex, setActiveSignatureIndex] = React.useState(0)
  const [viewAllSignatures, setViewAllSignatures] = React.useState(false)
  const [progress, setProgress] = React.useState<BookletProgressMap>({})

  const config = userConfig ?? urlConfig ?? INITIAL_CONFIG

  const handleConfigChange = React.useCallback(
    (next: BookletConfig) => {
      if (getStructureKey(config) !== getStructureKey(next)) {
        setProgress({})
        setActiveSignatureIndex(0)
      }
      const nextEffectiveLayout = getEffectiveLayoutKind(
        next.pagesPerSide,
        next.layoutKind
      )
      if (nextEffectiveLayout !== "booklet" || next.mode === "single") {
        setViewAllSignatures(false)
      }
      setUserConfig(next)
      syncConfigToUrl(next)
    },
    [config]
  )

  const plan = React.useMemo(() => calculateBookletPlan(config), [config])

  const safeSignatureIndex =
    plan.ok && activeSignatureIndex < plan.signatures.length
      ? activeSignatureIndex
      : 0

  const handleTogglePass = React.useCallback(
    (signatureIndex: number, pass: "front" | "back") => {
      setProgress((prev) => {
        const current = prev[signatureIndex] ?? { front: false, back: false }
        return {
          ...prev,
          [signatureIndex]: {
            ...current,
            [pass]: !current[pass],
          },
        }
      })
    },
    []
  )

  const handleResetProgress = React.useCallback(() => {
    setProgress({})
  }, [])

  const activeSignature = plan.ok
    ? (plan.signatures[safeSignatureIndex] ?? plan.signatures[0])
    : null

  return (
    <main className="page-container space-y-8 py-8 pb-16 sm:space-y-10 sm:py-12 sm:pb-24">
      <header className="space-y-4 border-b border-border pb-8">
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-brand"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>{catalogCopy.backToAllTools}</span>
        </Link>

        <div className="space-y-3">
          <h1
            id="booklet-tool-heading"
            className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-display-lg"
          >
            {copy.header.title}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {copy.header.subtitle}
          </p>
        </div>
      </header>

      <section aria-labelledby="booklet-tool-heading">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 lg:col-span-4">
            <BookletControls
              config={config}
              plan={plan}
              onChange={handleConfigChange}
              copy={copy}
            />
          </div>

          <div className="min-w-0 space-y-6 lg:col-span-8">
            {!plan.ok ? (
              <div
                role="alert"
                className="space-y-4 rounded-3xl border border-destructive/40 bg-card p-6 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="mt-0.5 size-5 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h2 className="font-display text-lg font-semibold text-foreground">
                      {copy.workbench.errorHeading}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {copy.errors[plan.errorCode]}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={() => handleConfigChange(INITIAL_CONFIG)}
                >
                  {copy.workbench.resetExampleBtn}
                </Button>
              </div>
            ) : (
              <>
                {plan.totalBlankPages > 0 ? (
                  <div
                    role="status"
                    className="flex items-start gap-3 rounded-2xl border border-border bg-secondary/60 p-4 sm:p-5"
                  >
                    <Info
                      className="mt-0.5 size-5 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {copy.workbench.blankPagesNotice(
                        plan.signatures.length > 1,
                        plan.pagesPerSheet,
                        plan.totalBlankPages
                      )}
                    </p>
                  </div>
                ) : null}

                {plan.anyExceedsWordLimit ? (
                  <div
                    role="status"
                    className="flex items-start gap-3 rounded-2xl border border-warning/40 bg-warning-soft/50 p-4 sm:p-5"
                  >
                    <AlertTriangle
                      className="mt-0.5 size-5 shrink-0 text-warning"
                      aria-hidden="true"
                    />
                    <p className="text-sm leading-relaxed text-foreground">
                      {copy.workbench.wordLimitWarning(
                        plan.layoutKind === "booklet"
                      )}
                    </p>
                  </div>
                ) : null}

                <BookletPrintPasses
                  plan={plan}
                  activeSignatureIndex={safeSignatureIndex}
                  onSelectSignature={setActiveSignatureIndex}
                  reverseBackPass={config.reverseBackPass}
                  progress={progress}
                  onTogglePass={handleTogglePass}
                  onResetProgress={handleResetProgress}
                  viewAllSignatures={viewAllSignatures}
                  onToggleViewAll={setViewAllSignatures}
                  copy={copy}
                />

                {activeSignature && !viewAllSignatures ? (
                  <BookletSheetMap
                    signature={activeSignature}
                    totalSignatures={plan.signatures.length}
                    pagesPerSide={plan.pagesPerSide}
                    layoutKind={plan.layoutKind}
                    progress={progress[activeSignature.signatureIndex]}
                    copy={copy.sheetMap}
                  />
                ) : null}
              </>
            )}
          </div>
        </div>
      </section>

      <BookletSeoGuide copy={copy.guide} />

      <ToolTindyCta variant="booklet" />
    </main>
  )
}
