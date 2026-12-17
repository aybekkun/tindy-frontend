import * as React from "react"
import { Copy, Download, ShieldCheck } from "lucide-react"

import { DotPattern } from "@/components/magicui/dot-pattern"
import { Button } from "@/components/ui/button"
import type { QrGeneratorCopy } from "@/features/tools/qr-generator/i18n"
import type { QrStyleConfig } from "@/features/tools/qr-generator/types/qr"
import {
  buildQrSvgString,
  renderQrToCanvas,
  type QrMatrix,
} from "@/features/tools/qr-generator/utils/qr-renderer"

interface QrPreviewStageProps {
  matrix: QrMatrix | null
  matrixError: string | null
  style: QrStyleConfig
  isValid: boolean
  copy: QrGeneratorCopy
}

export function QrPreviewStage({
  matrix,
  matrixError,
  style,
  isValid,
  copy,
}: QrPreviewStageProps) {
  const [statusMessage, setStatusMessage] = React.useState("")
  const [busy, setBusy] = React.useState(false)

  const svgString = React.useMemo(() => {
    if (!matrix || !isValid) return null
    return buildQrSvgString(matrix, style, copy.renderer.svgAriaLabel)
  }, [copy.renderer.svgAriaLabel, matrix, isValid, style])

  const canExport = Boolean(matrix && svgString && isValid && !busy)

  async function handleDownloadPng() {
    if (!matrix || !isValid) return
    setBusy(true)
    setStatusMessage("")
    try {
      const canvas = document.createElement("canvas")
      await renderQrToCanvas(canvas, matrix, style)
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png")
      )
      if (!blob) throw new Error("PNG export failed")

      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `qr-tindy-${style.exportSize}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)

      setStatusMessage(copy.preview.statusPngDownloaded(style.exportSize))
    } catch {
      setStatusMessage(copy.preview.statusPngError)
    } finally {
      setBusy(false)
    }
  }

  function handleDownloadSvg() {
    if (!svgString || !isValid) return
    const blob = new Blob([svgString], {
      type: "image/svg+xml;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "qr-tindy.svg"
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    setStatusMessage(copy.preview.statusSvgDownloaded)
  }

  async function handleCopyPng() {
    if (!matrix || !isValid) return
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof ClipboardItem === "undefined"
    ) {
      setStatusMessage(copy.preview.statusCopyUnsupported)
      return
    }
    setBusy(true)
    try {
      const canvas = document.createElement("canvas")
      await renderQrToCanvas(canvas, matrix, style)
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png")
      )
      if (!blob) throw new Error("Copy failed")
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ])
      setStatusMessage(copy.preview.statusCopied)
    } catch {
      setStatusMessage(copy.preview.statusCopyFailed)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4 lg:sticky lg:top-24">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
        <DotPattern
          width={22}
          height={22}
          className="text-foreground/[0.06] dark:text-foreground/[0.09]"
        />

        <div className="relative z-10 flex flex-col items-center gap-6">
          <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium">{copy.preview.title}</span>
            <span className="font-mono">
              {matrix
                ? copy.preview.modulesCount(matrix.size)
                : copy.preview.waitingInput}
            </span>
          </div>

          <div className="flex aspect-square w-full max-w-[300px] items-center justify-center overflow-hidden rounded-2xl border border-border bg-white p-4 shadow-xs">
            {matrixError ? (
              <p
                role="alert"
                className="text-center text-sm text-destructive"
              >
                {matrixError}
              </p>
            ) : svgString ? (
              <div
                className="h-full w-full [&>svg]:h-full [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: svgString }}
              />
            ) : (
              <p className="text-center text-sm text-muted-foreground">
                {copy.preview.emptyPrompt}
              </p>
            )}
          </div>

          <div className="flex w-full flex-col gap-3">
            <Button
              type="button"
              size="lg"
              disabled={!canExport}
              onClick={handleDownloadPng}
              className="w-full"
            >
              <Download className="size-4" aria-hidden="true" />
              <span>{copy.preview.downloadPng(style.exportSize)}</span>
            </Button>

            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={!canExport}
                onClick={handleDownloadSvg}
                className="w-full px-3"
              >
                <Download className="size-4" aria-hidden="true" />
                <span>{copy.preview.downloadSvg}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={!canExport}
                onClick={handleCopyPng}
                className="w-full px-3"
              >
                <Copy className="size-4" aria-hidden="true" />
                <span>{copy.preview.copyButton}</span>
              </Button>
            </div>
          </div>

          <p
            aria-live="polite"
            className="min-h-[1lh] text-center text-sm font-medium text-brand"
          >
            {statusMessage}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
        <ShieldCheck
          className="mt-0.5 size-4 shrink-0 text-brand"
          aria-hidden="true"
        />
        <p>{copy.preview.privacyNote}</p>
      </div>
    </div>
  )
}
