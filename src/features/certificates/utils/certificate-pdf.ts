import { jsPDF } from "jspdf"

import {
  drawSecurityOverlayOnCanvas,
  renderBlueStippleWaveCanvas,
} from "@/features/certificates/utils/certificate-security-art"
import { translate } from "@/lib/i18n"
import type { CertificateDto, CertificateVerifyDto } from "@/types/api"
import { formatShortDate } from "@/utils/format"

type PrintableCertificate = Pick<
  CertificateDto | CertificateVerifyDto,
  | "code"
  | "studentFullName"
  | "courseTitle"
  | "teacherName"
  | "issuedAt"
  | "verificationUrl"
>

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ""

  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

export function downloadCertificatePdf(
  certificate: PrintableCertificate,
  qrCanvas: HTMLCanvasElement | null
): void {
  const width = 1754
  const height = 1240
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")
  if (!ctx) return

  // 1. Deep-blue stipple wave texture background
  renderBlueStippleWaveCanvas(canvas, width, height)

  // 2. Left-side dark radial scrim to keep typography crisp over waves
  const scrim = ctx.createRadialGradient(
    width * 0.25,
    height * 0.42,
    80,
    width * 0.35,
    height * 0.5,
    width * 0.85
  )
  scrim.addColorStop(0, "rgba(4, 9, 24, 0.86)")
  scrim.addColorStop(0.65, "rgba(4, 9, 24, 0.45)")
  scrim.addColorStop(1, "rgba(4, 9, 24, 0.12)")
  ctx.fillStyle = scrim
  ctx.fillRect(0, 0, width, height)

  // 3. Banknote guilloche waves, rosette seal, security border, and microprint
  drawSecurityOverlayOnCanvas(ctx, width, height, certificate.code)

  // 4. Top header: Brand + serial pill
  ctx.fillStyle = "#60a5fa"
  ctx.font = "700 36px Geist, Arial, sans-serif"
  ctx.fillText("TINDY", 136, 170)

  const badgeText = `№ ${certificate.code}`
  ctx.font = "600 22px monospace"
  const badgeW = ctx.measureText(badgeText).width + 44
  const badgeX = 136
  const badgeY = 198
  ctx.fillStyle = "rgba(56, 189, 248, 0.14)"
  ctx.strokeStyle = "rgba(147, 197, 253, 0.42)"
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(badgeX, badgeY, badgeW, 44, 22)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = "#bae6fd"
  ctx.fillText(badgeText, badgeX + 22, badgeY + 30)

  // 5. Main Certificate Title
  ctx.fillStyle = "#ffffff"
  ctx.font = "700 88px Geist, Arial, sans-serif"
  ctx.fillText(translate("cert.pdf.title"), 136, 368)

  ctx.fillStyle = "rgba(186, 230, 253, 0.85)"
  ctx.font = "400 30px Geist, Arial, sans-serif"
  ctx.fillText(translate("cert.pdf.confirms"), 136, 434)

  // 6. Student Full Name
  ctx.fillStyle = "#93c5fd"
  ctx.font = "700 68px Geist, Arial, sans-serif"
  ctx.fillText(certificate.studentFullName, 136, 532)

  // Luminous blue rule under student name
  const lineGrad = ctx.createLinearGradient(136, 0, 1140, 0)
  lineGrad.addColorStop(0, "rgba(56, 189, 248, 0.85)")
  lineGrad.addColorStop(1, "rgba(56, 189, 248, 0.08)")
  ctx.strokeStyle = lineGrad
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(136, 566)
  ctx.lineTo(1140, 566)
  ctx.stroke()

  ctx.fillStyle = "rgba(224, 242, 254, 0.82)"
  ctx.font = "400 30px Geist, Arial, sans-serif"
  ctx.fillText(translate("cert.pdf.completedCourse"), 136, 638)

  // 7. Course Title (wrapped)
  ctx.fillStyle = "#ffffff"
  ctx.font = "600 46px Geist, Arial, sans-serif"
  const titleLines = wrapText(ctx, `«${certificate.courseTitle}»`, 1040)
  let y = 716
  for (const line of titleLines.slice(0, 3)) {
    ctx.fillText(line, 136, y)
    y += 64
  }

  // 8. Footer metadata grid
  const footerY = 1020
  ctx.strokeStyle = "rgba(147, 197, 253, 0.22)"
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(136, footerY - 38)
  ctx.lineTo(1140, footerY - 38)
  ctx.stroke()

  ctx.fillStyle = "rgba(147, 197, 253, 0.68)"
  ctx.font = "600 18px monospace"
  ctx.fillText(translate("cert.pdf.teacher"), 136, footerY)
  ctx.fillText(translate("cert.pdf.issuedDate"), 620, footerY)

  ctx.fillStyle = "#ffffff"
  ctx.font = "600 28px Geist, Arial, sans-serif"
  ctx.fillText(certificate.teacherName, 136, footerY + 42)
  ctx.fillText(formatShortDate(certificate.issuedAt), 620, footerY + 42)

  // 9. Protected QR verification block on bottom right
  if (qrCanvas) {
    const qrBoxX = width - 404
    const qrBoxY = height - 416
    const qrBoxW = 268
    const qrBoxH = 290

    ctx.fillStyle = "rgba(255, 255, 255, 0.97)"
    ctx.strokeStyle = "rgba(147, 197, 253, 0.75)"
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(qrBoxX, qrBoxY, qrBoxW, qrBoxH, 24)
    ctx.fill()
    ctx.stroke()

    ctx.drawImage(qrCanvas, qrBoxX + 24, qrBoxY + 24, 220, 220)

    ctx.fillStyle = "#475569"
    ctx.font = "500 14px monospace"
    ctx.textAlign = "center"
    ctx.fillText(certificate.code, qrBoxX + qrBoxW / 2, qrBoxY + 270)
    ctx.textAlign = "left"
  }

  const imageData = canvas.toDataURL("image/png")
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  })
  pdf.addImage(imageData, "PNG", 0, 0, 297, 210)
  pdf.save(`${certificate.code}.pdf`)
}
