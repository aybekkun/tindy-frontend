import { jsPDF } from "jspdf"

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
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) return

  // Warm paper background
  ctx.fillStyle = "#f9f8f4"
  ctx.fillRect(0, 0, width, height)

  // Outer editorial dark border
  ctx.strokeStyle = "#18181b"
  ctx.lineWidth = 18
  ctx.strokeRect(48, 48, width - 96, height - 96)

  // Subtle blue inner frame
  ctx.strokeStyle = "#2563eb"
  ctx.lineWidth = 3
  ctx.strokeRect(76, 76, width - 152, height - 152)

  // Top brand badge
  ctx.fillStyle = "#2563eb"
  ctx.font = "600 32px Onest, Geist, Arial, sans-serif"
  ctx.fillText("TINDY", 136, 172)

  ctx.fillStyle = "#71717a"
  ctx.font = "500 22px monospace"
  ctx.fillText(`CERTIFICATE · ${certificate.code}`, 136, 212)

  // Main heading
  ctx.fillStyle = "#18181b"
  ctx.font = "600 84px Onest, Geist, Arial, sans-serif"
  ctx.fillText("СЕРТИФИКАТ", 136, 355)

  ctx.fillStyle = "#52525b"
  ctx.font = "400 30px Geist, Arial, sans-serif"
  ctx.fillText("Настоящий сертификат подтверждает, что", 136, 425)

  // Student Full Name
  ctx.fillStyle = "#2563eb"
  ctx.font = "600 66px Georgia, 'EB Garamond', serif"
  ctx.fillText(certificate.studentFullName, 136, 520)

  // Underline
  ctx.strokeStyle = "#e4e4e7"
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(136, 554)
  ctx.lineTo(1160, 554)
  ctx.stroke()

  ctx.fillStyle = "#52525b"
  ctx.font = "400 30px Geist, Arial, sans-serif"
  ctx.fillText(
    "успешно прошёл(а) 100% программы образовательного курса",
    136,
    626
  )

  // Course Title (wrapped)
  ctx.fillStyle = "#18181b"
  ctx.font = "600 46px Georgia, 'EB Garamond', serif"
  const titleLines = wrapText(ctx, `«${certificate.courseTitle}»`, 1080)
  let y = 702
  for (const line of titleLines.slice(0, 3)) {
    ctx.fillText(line, 136, y)
    y += 62
  }

  // Footer metadata
  const footerY = 1040
  ctx.fillStyle = "#71717a"
  ctx.font = "500 22px Geist, Arial, sans-serif"
  ctx.fillText("Преподаватель", 136, footerY)
  ctx.fillText("Дата выдачи", 620, footerY)

  ctx.fillStyle = "#18181b"
  ctx.font = "600 28px Geist, Arial, sans-serif"
  ctx.fillText(certificate.teacherName, 136, footerY + 42)
  ctx.fillText(formatShortDate(certificate.issuedAt), 620, footerY + 42)

  // QR block bottom right
  if (qrCanvas) {
    const qrBoxX = width - 420
    const qrBoxY = height - 410
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(qrBoxX, qrBoxY, 260, 260)
    ctx.strokeStyle = "#e4e4e7"
    ctx.lineWidth = 2
    ctx.strokeRect(qrBoxX, qrBoxY, 260, 260)
    ctx.drawImage(qrCanvas, qrBoxX + 18, qrBoxY + 18, 224, 224)

    ctx.fillStyle = "#71717a"
    ctx.font = "500 18px monospace"
    ctx.fillText("СКАНИРУЙТЕ ДЛЯ ПРОВЕРКИ", qrBoxX + 10, qrBoxY + 292)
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
