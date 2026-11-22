import { useRef } from "react"
import { Link } from "@tanstack/react-router"
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Share2,
} from "lucide-react"
import { QRCodeCanvas } from "qrcode.react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { downloadCertificatePdf } from "@/features/certificates/utils/certificate-pdf"
import type { CertificateDto, CertificateVerifyDto } from "@/types/api"
import { formatShortDate } from "@/utils/format"

interface CertificateCardProps {
  certificate: CertificateDto | CertificateVerifyDto
  showVerifyLink?: boolean
}

export function CertificateCard({
  certificate,
  showVerifyLink = true,
}: CertificateCardProps) {
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(certificate.verificationUrl)
      toast.success("Ссылка на проверку сертификата скопирована")
    } catch {
      toast.error("Не удалось скопировать ссылку")
    }
  }

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({
          title: `Сертификат Tindy — ${certificate.courseTitle}`,
          text: `${certificate.studentFullName} успешно завершил(а) курс «${certificate.courseTitle}» на Tindy`,
          url: certificate.verificationUrl,
        })
        return
      } catch {
        // User cancelled share or unsupported, fallback to copy
      }
    }
    await handleCopy()
  }

  return (
    <article className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
      <div className="relative overflow-hidden bg-inverse p-6 text-inverse-foreground sm:p-8">
        <img
          src="/images/art/panel-grain.webp"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
        />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-highlight/30 bg-highlight/10 px-3 py-1 font-mono text-xs text-highlight">
              <CheckCircle2 className="size-3.5" />
              {certificate.code}
            </span>

            <p className="mt-5 text-xs uppercase tracking-[0.14em] text-inverse-foreground/60">
              Сертификат о 100% прохождении курса
            </p>
            <h3 className="mt-2 font-serif text-2xl font-medium text-highlight sm:text-3xl">
              {certificate.studentFullName}
            </h3>
            <p className="mt-3 font-serif text-lg text-inverse-foreground/90 sm:text-xl">
              «{certificate.courseTitle}»
            </p>

            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-xs text-inverse-foreground/70">
              <span>Преподаватель: {certificate.teacherName}</span>
              <span>Выдан: {formatShortDate(certificate.issuedAt)}</span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center rounded-2xl bg-white p-3 text-center shadow-sm">
            <QRCodeCanvas
              ref={qrCanvasRef}
              value={certificate.verificationUrl}
              size={112}
              level="M"
            />
            <span className="mt-1.5 font-mono text-[10px] font-medium text-zinc-600">
              QR ВЕРИФИКАЦИЯ
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-card px-6 py-4 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            onClick={() =>
              downloadCertificatePdf(certificate, qrCanvasRef.current)
            }
          >
            <Download />
            Скачать PDF
          </Button>
          <Button size="sm" variant="outline" onClick={handleShare}>
            <Share2 />
            Поделиться
          </Button>
          <Button size="sm" variant="ghost" onClick={handleCopy}>
            <Copy />
            Копировать ссылку
          </Button>
        </div>

        {showVerifyLink && (
          <Button size="sm" variant="link" asChild>
            <Link
              to="/certificates/verify/$code"
              params={{ code: certificate.code }}
            >
              Страница проверки
              <ExternalLink />
            </Link>
          </Button>
        )}
      </div>
    </article>
  )
}
