import QRCode from "qrcode"

import type { QrStyleConfig } from "@/features/tools/qr-generator/types/qr"

export interface QrMatrix {
  size: number
  isDark: (row: number, col: number) => boolean
}

export interface QrMatrixResult {
  matrix: QrMatrix | null
  error: string | null
}

export function createQrMatrix(
  payload: string,
  ecLevel: QrStyleConfig["ecLevel"],
  limitExceededMessage: string
): QrMatrixResult {
  if (!payload) {
    return { matrix: null, error: null }
  }
  try {
    const qr = QRCode.create(payload, { errorCorrectionLevel: ecLevel })
    const size = qr.modules.size
    return {
      matrix: {
        size,
        isDark: (row: number, col: number) => Boolean(qr.modules.get(row, col)),
      },
      error: null,
    }
  } catch {
    return {
      matrix: null,
      error: limitExceededMessage,
    }
  }
}

function isFinderModule(row: number, col: number, size: number): boolean {
  const inTopLeft = row < 7 && col < 7
  const inTopRight = row < 7 && col >= size - 7
  const inBottomLeft = row >= size - 7 && col < 7
  return inTopLeft || inTopRight || inBottomLeft
}

function isInsideLogoCutout(
  row: number,
  col: number,
  size: number,
  logoSizeRatio: number
): boolean {
  const logoModules = Math.ceil(size * logoSizeRatio)
  const pad = 1
  const half = (logoModules + pad * 2) / 2
  const center = size / 2
  return (
    row + 0.5 >= center - half &&
    row + 0.5 <= center + half &&
    col + 0.5 >= center - half &&
    col + 0.5 <= center + half
  )
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

export function buildQrSvgString(
  matrix: QrMatrix,
  style: QrStyleConfig,
  svgAriaLabel: string
): string {
  const { size } = matrix
  const margin = Math.max(0, Math.min(8, style.margin))
  const total = size + margin * 2

  const squareParts: string[] = []
  const circleParts: string[] = []

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!matrix.isDark(r, c)) continue
      if (
        style.logoDataUrl &&
        isInsideLogoCutout(r, c, size, style.logoSizeRatio)
      ) {
        continue
      }
      const x = c + margin
      const y = r + margin

      if (style.dotStyle === "rounded" && !isFinderModule(r, c, size)) {
        const cx = x + 0.5
        const cy = y + 0.5
        const rad = 0.42
        circleParts.push(
          `M${cx - rad},${cy}a${rad},${rad} 0 1,0 ${rad * 2},0a${rad},${rad} 0 1,0 -${rad * 2},0`
        )
      } else {
        squareParts.push(`M${x},${y}h1v1h-1z`)
      }
    }
  }

  const combinedPath = [...squareParts, ...circleParts].join("")

  let logoMarkup = ""
  if (style.logoDataUrl) {
    const logoUnits = size * style.logoSizeRatio
    const cutoutPad = 0.7
    const boxSize = logoUnits + cutoutPad * 2
    const boxXY = (total - boxSize) / 2
    const logoXY = (total - logoUnits) / 2
    logoMarkup = `<rect x="${boxXY.toFixed(2)}" y="${boxXY.toFixed(2)}" width="${boxSize.toFixed(2)}" height="${boxSize.toFixed(2)}" fill="${escapeXmlAttr(style.bgColor)}" /><image href="${escapeXmlAttr(style.logoDataUrl)}" x="${logoXY.toFixed(2)}" y="${logoXY.toFixed(2)}" width="${logoUnits.toFixed(2)}" height="${logoUnits.toFixed(2)}" preserveAspectRatio="xMidYMid meet" />`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${style.exportSize}" height="${style.exportSize}" shape-rendering="${style.dotStyle === "square" ? "crispEdges" : "geometricPrecision"}" role="img" aria-label="${escapeXmlAttr(svgAriaLabel)}"><rect width="${total}" height="${total}" fill="${escapeXmlAttr(style.bgColor)}" /><path d="${combinedPath}" fill="${escapeXmlAttr(style.fgColor)}" />${logoMarkup}</svg>`
}

export async function renderQrToCanvas(
  canvas: HTMLCanvasElement,
  matrix: QrMatrix,
  style: QrStyleConfig
): Promise<void> {
  const px = style.exportSize
  canvas.width = px
  canvas.height = px

  const ctx = canvas.getContext("2d")
  if (!ctx) return

  const margin = Math.max(0, Math.min(8, style.margin))
  const total = matrix.size + margin * 2
  const unit = px / total

  ctx.fillStyle = style.bgColor
  ctx.fillRect(0, 0, px, px)

  ctx.fillStyle = style.fgColor

  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (!matrix.isDark(r, c)) continue
      if (
        style.logoDataUrl &&
        isInsideLogoCutout(r, c, matrix.size, style.logoSizeRatio)
      ) {
        continue
      }

      const x = (c + margin) * unit
      const y = (r + margin) * unit

      if (
        style.dotStyle === "rounded" &&
        !isFinderModule(r, c, matrix.size)
      ) {
        ctx.beginPath()
        ctx.arc(x + unit / 2, y + unit / 2, unit * 0.42, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillRect(
          Math.floor(x),
          Math.floor(y),
          Math.ceil(unit),
          Math.ceil(unit)
        )
      }
    }
  }

  if (style.logoDataUrl) {
    const logoUnits = matrix.size * style.logoSizeRatio
    const cutoutPad = 0.7
    const boxPx = (logoUnits + cutoutPad * 2) * unit
    const boxPos = (px - boxPx) / 2
    ctx.fillStyle = style.bgColor
    ctx.fillRect(boxPos, boxPos, boxPx, boxPx)

    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error("Logo image load failed"))
      img.src = style.logoDataUrl!
    })

    const logoPx = logoUnits * unit
    const logoPos = (px - logoPx) / 2
    const ratio = Math.min(logoPx / img.width, logoPx / img.height)
    const drawW = img.width * ratio
    const drawH = img.height * ratio
    const drawX = logoPos + (logoPx - drawW) / 2
    const drawY = logoPos + (logoPx - drawH) / 2
    ctx.drawImage(img, drawX, drawY, drawW, drawH)
  }
}

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, "")
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ]
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ]
  }
  return null
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

export function getHexContrastRatio(hexA: string, hexB: string): number | null {
  const rgbA = hexToRgb(hexA)
  const rgbB = hexToRgb(hexB)
  if (!rgbA || !rgbB) return null
  const lumA = relativeLuminance(rgbA)
  const lumB = relativeLuminance(rgbB)
  const brightest = Math.max(lumA, lumB)
  const darkest = Math.min(lumA, lumB)
  return (brightest + 0.05) / (darkest + 0.05)
}
