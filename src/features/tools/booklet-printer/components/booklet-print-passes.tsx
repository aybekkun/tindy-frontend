import * as React from "react"
import {
  ArrowRight,
  Check,
  Copy,
  ListChecks,
  Printer,
  RotateCcw,
  Table2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import type { BookletPrinterCopy } from "@/features/tools/booklet-printer/i18n"
import type {
  BookletCalculationResult,
  BookletSignaturePlan,
  LayoutKind,
  PagesPerSide,
} from "@/features/tools/booklet-printer/types/booklet"
import { cn } from "@/lib/utils"

export interface SignaturePassProgress {
  front: boolean
  back: boolean
}

export type BookletProgressMap = Record<number, SignaturePassProgress>

interface BookletPrintPassesProps {
  plan: Extract<BookletCalculationResult, { ok: true }>
  activeSignatureIndex: number
  onSelectSignature: (index: number) => void
  reverseBackPass: boolean
  progress: BookletProgressMap
  onTogglePass: (signatureIndex: number, pass: "front" | "back") => void
  onResetProgress: () => void
  viewAllSignatures: boolean
  onToggleViewAll: (showAll: boolean) => void
  copy: BookletPrinterCopy
}

type CopyKey = string

function fallbackCopy(text: string) {
  if (typeof document === "undefined") return
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.setAttribute("readonly", "")
  textarea.style.position = "fixed"
  textarea.style.opacity = "0"
  document.body.appendChild(textarea)
  textarea.select()
  try {
    document.execCommand("copy")
  } finally {
    document.body.removeChild(textarea)
  }
}

function getPrintDialogHints(
  pagesPerSide: PagesPerSide,
  layoutKind: LayoutKind,
  hintsByMode: BookletPrinterCopy["passes"]["hintsByMode"]
) {
  if (pagesPerSide === 1) return hintsByMode.p1
  if (pagesPerSide === 2 && layoutKind === "booklet") {
    return hintsByMode.p2Booklet
  }
  if (pagesPerSide === 2) return hintsByMode.p2Standard
  if (layoutKind === "booklet") return hintsByMode.p4Booklet
  return hintsByMode.p4Standard
}

function CopyButton({
  value,
  copyKey,
  copiedKey,
  onCopy,
  variant = "primary",
  label,
  copiedLabel,
}: {
  value: string
  copyKey: CopyKey
  copiedKey: CopyKey | null
  onCopy: (key: CopyKey, text: string) => void
  variant?: "primary" | "outline"
  label: string
  copiedLabel: string
}) {
  const isCopied = copiedKey === copyKey

  return (
    <Button
      type="button"
      variant={variant === "primary" ? "default" : "outline"}
      onClick={() => onCopy(copyKey, value)}
    >
      {isCopied ? (
        <>
          <Check className="size-4" aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="size-4" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </Button>
  )
}

function PassDoneButton({
  done,
  passLabel,
  copy,
  onClick,
}: {
  done: boolean
  passLabel: string
  copy: BookletPrinterCopy["passes"]
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={done}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors",
        done
          ? "border-success bg-success-soft/60 text-foreground"
          : "border-border bg-background text-muted-foreground hover:border-brand/50 hover:text-foreground"
      )}
    >
      <Check
        className={cn(
          "size-4",
          done ? "text-success" : "text-muted-foreground"
        )}
        aria-hidden="true"
      />
      <span>
        {done ? copy.passMarked(passLabel) : copy.passMarkAction(passLabel)}
      </span>
    </button>
  )
}

export function BookletPrintPasses({
  plan,
  activeSignatureIndex,
  onSelectSignature,
  reverseBackPass,
  progress,
  onTogglePass,
  onResetProgress,
  viewAllSignatures,
  onToggleViewAll,
  copy,
}: BookletPrintPassesProps) {
  const [copiedKey, setCopiedKey] = React.useState<CopyKey | null>(null)
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopy = React.useCallback((key: CopyKey, text: string) => {
    const finishCopy = () => {
      setCopiedKey(key)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 2000)
    }

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(finishCopy)
        .catch(() => {
          fallbackCopy(text)
          finishCopy()
        })
    } else {
      fallbackCopy(text)
      finishCopy()
    }
  }, [])

  const hasMultipleSignatures = plan.signatures.length > 1
  const currentSignature: BookletSignaturePlan =
    plan.signatures[activeSignatureIndex] ?? plan.signatures[0]
  const currentProgress = progress[currentSignature.signatureIndex] ?? {
    front: false,
    back: false,
  }

  const completedSignaturesCount = plan.signatures.filter((sig) => {
    const entry = progress[sig.signatureIndex]
    return Boolean(entry?.front && entry?.back)
  }).length

  const hasAnyProgress = plan.signatures.some((sig) => {
    const entry = progress[sig.signatureIndex]
    return Boolean(entry?.front || entry?.back)
  })

  const nextSignatureIndex =
    activeSignatureIndex + 1 < plan.signatures.length
      ? activeSignatureIndex + 1
      : null

  const hints = getPrintDialogHints(
    plan.pagesPerSide,
    plan.layoutKind,
    copy.passes.hintsByMode
  )

  return (
    <div className="space-y-5">
      <div className="space-y-3 rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Printer className="size-4 text-brand" aria-hidden="true" />
          <span>{copy.passes.hintsHeading}</span>
        </div>

        <dl className="grid grid-cols-1 gap-3 border-t border-border pt-3 text-sm sm:grid-cols-3">
          <div className="space-y-0.5">
            <dt className="text-xs text-muted-foreground">
              {copy.passes.hintPagesLabel}
            </dt>
            <dd className="font-semibold text-foreground">
              {hints.pagesSetting}
            </dd>
          </div>
          <div className="space-y-0.5">
            <dt className="text-xs text-muted-foreground">
              {copy.passes.hintOrientationLabel}
            </dt>
            <dd className="font-semibold text-foreground">
              {hints.orientationSetting}
            </dd>
          </div>
          <div className="space-y-0.5">
            <dt className="text-xs text-muted-foreground">
              {copy.passes.hintAssemblyLabel}
            </dt>
            <dd className="font-semibold text-foreground">
              {hints.assemblySetting}
            </dd>
          </div>
        </dl>
      </div>

      {hasMultipleSignatures ? (
        <div className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="font-display text-lg font-semibold text-foreground">
                {copy.passes.sigProgressTitle}{" "}
                <span className="font-mono">
                  {copy.passes.sigProgressCount(
                    completedSignaturesCount,
                    plan.signatures.length
                  )}
                </span>
              </h2>
              <p className="text-sm text-muted-foreground">
                {copy.passes.sigProgressSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onToggleViewAll(!viewAllSignatures)}
              >
                {viewAllSignatures ? (
                  <>
                    <ListChecks className="size-4" aria-hidden="true" />
                    <span>{copy.passes.viewSingleBtn}</span>
                  </>
                ) : (
                  <>
                    <Table2 className="size-4" aria-hidden="true" />
                    <span>{copy.passes.viewTableBtn}</span>
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasAnyProgress}
                onClick={onResetProgress}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                <span>{copy.passes.resetMarksBtn}</span>
              </Button>
            </div>
          </div>

          {!viewAllSignatures ? (
            <div
              role="tablist"
              aria-label={copy.passes.sigTabListAria}
              className="flex flex-wrap gap-2"
            >
              {plan.signatures.map((sig, idx) => {
                const entry = progress[sig.signatureIndex]
                const isDone = Boolean(entry?.front && entry?.back)
                const isPartial =
                  Boolean(entry?.front || entry?.back) && !isDone
                const isActive = idx === activeSignatureIndex

                return (
                  <button
                    key={sig.signatureIndex}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectSignature(idx)}
                    className={cn(
                      "inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-medium transition-colors",
                      isActive
                        ? "border-brand bg-brand-soft text-brand"
                        : isDone
                          ? "border-success bg-success-soft/50 text-foreground"
                          : "border-border bg-secondary/70 text-muted-foreground hover:border-brand/50 hover:text-foreground"
                    )}
                  >
                    {isDone ? (
                      <Check
                        className="size-3.5 text-success"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span>{copy.passes.sigTabLabel(sig.signatureIndex)}</span>
                    <span className="font-mono text-xs opacity-80">
                      {sig.startPage}-{sig.endPage}
                    </span>
                    {isPartial ? (
                      <span className="text-xs font-semibold text-brand">
                        1/2
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      {hasMultipleSignatures && viewAllSignatures ? (
        <div className="space-y-5">
          <div className="overflow-x-auto rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/60 text-muted-foreground">
                  <th className="px-4 py-3 font-medium">
                    {copy.passes.tableHeaders.signature}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {copy.passes.tableHeaders.pages}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {copy.passes.tableHeaders.sheetsA4}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {copy.passes.tableHeaders.pass1}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {copy.passes.tableHeaders.pass2}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {copy.passes.tableHeaders.status}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {plan.signatures.map((sig, idx) => {
                  const entry = progress[sig.signatureIndex] ?? {
                    front: false,
                    back: false,
                  }
                  const isDone = entry.front && entry.back

                  return (
                    <tr
                      key={sig.signatureIndex}
                      className="align-top transition-colors hover:bg-secondary/40"
                    >
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-foreground">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSignature(idx)
                            onToggleViewAll(false)
                          }}
                          className="underline decoration-border underline-offset-4 hover:text-brand hover:decoration-brand"
                        >
                          {copy.passes.sigTabLabel(sig.signatureIndex)}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 font-mono whitespace-nowrap text-muted-foreground">
                        {sig.startPage}-{sig.endPage}
                      </td>
                      <td className="px-4 py-3.5 font-mono whitespace-nowrap text-muted-foreground">
                        {sig.sheetCount}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="space-y-2">
                          <code className="block max-w-xs rounded-xl bg-secondary/70 px-2.5 py-1.5 font-mono text-xs break-all text-foreground">
                            {sig.frontString}
                          </code>
                          <div className="flex flex-wrap items-center gap-2">
                            <CopyButton
                              value={sig.frontString}
                              copyKey={`tbl-f-${sig.signatureIndex}`}
                              copiedKey={copiedKey}
                              onCopy={handleCopy}
                              variant="outline"
                              label={copy.passes.tableCopyBtn}
                              copiedLabel={copy.passes.copied}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                onTogglePass(sig.signatureIndex, "front")
                              }
                              aria-pressed={entry.front}
                              className={cn(
                                "min-h-10 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors",
                                entry.front
                                  ? "border-success bg-success-soft/60 text-foreground"
                                  : "border-border text-muted-foreground hover:border-brand/50 hover:text-foreground"
                              )}
                            >
                              {entry.front
                                ? copy.passes.tablePass1Done
                                : copy.passes.tablePass1Todo}
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="space-y-2">
                          <code className="block max-w-xs rounded-xl bg-secondary/70 px-2.5 py-1.5 font-mono text-xs break-all text-foreground">
                            {sig.backString}
                          </code>
                          <div className="flex flex-wrap items-center gap-2">
                            <CopyButton
                              value={sig.backString}
                              copyKey={`tbl-b-${sig.signatureIndex}`}
                              copiedKey={copiedKey}
                              onCopy={handleCopy}
                              variant="outline"
                              label={copy.passes.tableCopyBtn}
                              copiedLabel={copy.passes.copied}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                onTogglePass(sig.signatureIndex, "back")
                              }
                              aria-pressed={entry.back}
                              className={cn(
                                "min-h-10 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors",
                                entry.back
                                  ? "border-success bg-success-soft/60 text-foreground"
                                  : "border-border text-muted-foreground hover:border-brand/50 hover:text-foreground"
                              )}
                            >
                              {entry.back
                                ? copy.passes.tablePass2Done
                                : copy.passes.tablePass2Todo}
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {isDone ? (
                          <span className="inline-flex items-center gap-1 font-medium text-success">
                            <Check className="size-4" aria-hidden="true" />
                            <span>{copy.passes.tableStatusDone}</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground">
                            {copy.passes.tableStatusPending}
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <details className="rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
            <summary className="cursor-pointer list-none font-semibold text-foreground">
              {copy.passes.advancedSummary}
            </summary>
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    {copy.passes.advancedAllFront}
                  </span>
                  <CopyButton
                    value={plan.allFrontString}
                    copyKey="all-front"
                    copiedKey={copiedKey}
                    onCopy={handleCopy}
                    variant="outline"
                    label={copy.passes.copyDefault}
                    copiedLabel={copy.passes.copied}
                  />
                </div>
                <div className="rounded-2xl bg-secondary/70 p-3 font-mono text-xs leading-relaxed break-all select-all text-foreground">
                  {plan.allFrontString}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    {copy.passes.advancedAllBack}
                  </span>
                  <CopyButton
                    value={plan.allBackString}
                    copyKey="all-back"
                    copiedKey={copiedKey}
                    onCopy={handleCopy}
                    variant="outline"
                    label={copy.passes.copyDefault}
                    copiedLabel={copy.passes.copied}
                  />
                </div>
                <div className="rounded-2xl bg-secondary/70 p-3 font-mono text-xs leading-relaxed break-all select-all text-foreground">
                  {plan.allBackString}
                </div>
              </div>
            </div>
          </details>
        </div>
      ) : (
        <div className="divide-y divide-border rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]">
          <div className="space-y-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-semibold text-foreground">
                  {copy.passes.pass1Title(
                    hasMultipleSignatures
                      ? currentSignature.signatureIndex
                      : null
                  )}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {copy.passes.pass1Subtitle(
                    currentSignature.startPage,
                    currentSignature.endPage,
                    currentSignature.sheetCount,
                    hints.pass1SummarySuffix
                  )}
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-brand-soft px-3 py-1 font-mono text-xs font-medium whitespace-nowrap text-brand">
                {copy.passes.sheetsRangeBadge(1, currentSignature.sheetCount)}
              </span>
            </div>

            <div
              aria-label={copy.passes.pass1Aria}
              className="rounded-2xl bg-secondary/70 p-4 font-mono text-sm leading-relaxed break-all select-all text-foreground"
            >
              {currentSignature.frontString}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <CopyButton
                value={currentSignature.frontString}
                copyKey={`sig-f-${currentSignature.signatureIndex}`}
                copiedKey={copiedKey}
                onCopy={handleCopy}
                variant="primary"
                label={copy.passes.copyDefault}
                copiedLabel={copy.passes.copied}
              />
              <PassDoneButton
                done={currentProgress.front}
                passLabel={copy.passes.pass1Label}
                copy={copy.passes}
                onClick={() =>
                  onTogglePass(currentSignature.signatureIndex, "front")
                }
              />
            </div>
          </div>

          <div className="space-y-3 bg-secondary/40 p-5 sm:p-6">
            <h3 className="font-display text-base font-semibold text-foreground">
              {copy.passes.flipHeading}
            </h3>
            <ol className="list-inside list-decimal space-y-1.5 text-sm leading-relaxed text-muted-foreground">
              <li>{copy.passes.flipSteps.step1(currentSignature.sheetCount)}</li>
              <li>
                {reverseBackPass
                  ? copy.passes.flipSteps.step2Reversed
                  : copy.passes.flipSteps.step2Direct}
              </li>
              <li>
                {plan.pagesPerSide === 1 || plan.pagesPerSide === 4
                  ? copy.passes.flipSteps.step3Rotate180
                  : copy.passes.flipSteps.step3NoRotate}
              </li>
              <li>{copy.passes.flipSteps.step4}</li>
            </ol>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-semibold text-foreground">
                  {copy.passes.pass2Title(
                    hasMultipleSignatures
                      ? currentSignature.signatureIndex
                      : null
                  )}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {reverseBackPass
                    ? copy.passes.pass2SubtitleReversed(
                        currentSignature.sheetCount
                      )
                    : copy.passes.pass2SubtitleDirect(
                        currentSignature.sheetCount
                      )}
                  {plan.pagesPerSide === 4 && plan.layoutKind === "booklet"
                    ? copy.passes.pass2A6CutNote
                    : ""}
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-brand-soft px-3 py-1 font-mono text-xs font-medium whitespace-nowrap text-brand">
                {reverseBackPass
                  ? copy.passes.sheetsRangeBadge(currentSignature.sheetCount, 1)
                  : copy.passes.sheetsRangeBadge(
                      1,
                      currentSignature.sheetCount
                    )}
              </span>
            </div>

            <div
              aria-label={copy.passes.pass2Aria}
              className="rounded-2xl bg-secondary/70 p-4 font-mono text-sm leading-relaxed break-all select-all text-foreground"
            >
              {currentSignature.backString}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <CopyButton
                value={currentSignature.backString}
                copyKey={`sig-b-${currentSignature.signatureIndex}`}
                copiedKey={copiedKey}
                onCopy={handleCopy}
                variant="primary"
                label={copy.passes.copyDefault}
                copiedLabel={copy.passes.copied}
              />
              <PassDoneButton
                done={currentProgress.back}
                passLabel={copy.passes.pass2Label}
                copy={copy.passes}
                onClick={() =>
                  onTogglePass(currentSignature.signatureIndex, "back")
                }
              />
              {hasMultipleSignatures && nextSignatureIndex !== null ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onSelectSignature(nextSignatureIndex)}
                >
                  <span>
                    {copy.passes.nextSignatureBtn(nextSignatureIndex + 1)}
                  </span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
