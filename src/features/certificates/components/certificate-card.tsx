import { useEffect, useMemo, useRef } from "react"
import { Link } from "@tanstack/react-router"
import {
  Copy,
  Download,
  ExternalLink,
  Share2,
  ShieldCheck,
} from "lucide-react"
import { QRCodeCanvas } from "qrcode.react"
import { toast } from "sonner"

import { Logo } from "@/components/shared/logo"
import { Button } from "@/components/ui/button"
import { downloadCertificatePdf } from "@/features/certificates/utils/certificate-pdf"
import {
  buildGuillocheRosettePath,
  buildGuillocheWavePaths,
  renderBlueStippleWaveCanvas,
} from "@/features/certificates/utils/certificate-security-art"
import { useTranslation } from "@/hooks/use-translation"
import type { CertificateDto, CertificateVerifyDto } from "@/types/api"
import { formatShortDate } from "@/utils/format"

interface CertificateCardProps {
  certificate: CertificateDto | CertificateVerifyDto
  showVerifyLink?: boolean
}

const GUILLOCHE_WAVES = buildGuillocheWavePaths(1000, 520, 14)
const ROSETTE_OUTER = buildGuillocheRosettePath(110, 110, 102, 74, 24)
const ROSETTE_MID = buildGuillocheRosettePath(110, 110, 82, 58, 18)
const ROSETTE_INNER = buildGuillocheRosettePath(110, 110, 60, 42, 12)

export function CertificateCard({
  certificate,
  showVerifyLink = true,
}: CertificateCardProps) {
  const { t, currentLang } = useTranslation()
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = bgCanvasRef.current
    if (!canvas) return
    renderBlueStippleWaveCanvas(canvas, 880, 460)
  }, [])

  const microprint = useMemo(
    () => `TINDY • ${certificate.code} • `.repeat(8),
    [certificate.code]
  )

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(certificate.verificationUrl)
      toast.success(t("cert.card.linkCopied"))
    } catch {
      toast.error(t("cert.card.linkCopyError"))
    }
  }

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({
          title: t("cert.card.shareTitle", { course: certificate.courseTitle }),
          text: t("cert.card.shareText", {
            name: certificate.studentFullName,
            course: certificate.courseTitle,
          }),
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
    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-card sm:rounded-3xl">
      <div className="relative isolate overflow-hidden bg-[#040918] p-5 text-white sm:p-8">
        {/* Procedural deep-blue stipple wave texture */}
        <canvas
          ref={bgCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover"
        />

        {/* Subtle reading scrim on the left so typography stays razor-sharp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(85%_95%_at_18%_42%,rgba(4,9,24,0.82),transparent_78%)]"
        />

        {/* Banknote guilloche harmonic line lattice */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        >
          {GUILLOCHE_WAVES.map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill="none"
              stroke="rgba(147, 197, 253, 0.1)"
              strokeWidth="1"
            />
          ))}
        </svg>

        {/* Security rosette watermark seal */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 220"
          className="pointer-events-none absolute -top-6 right-10 -z-10 hidden size-56 opacity-45 sm:block"
        >
          <path
            d={ROSETTE_OUTER}
            fill="none"
            stroke="rgba(147, 197, 253, 0.3)"
            strokeWidth="1"
          />
          <path
            d={ROSETTE_MID}
            fill="none"
            stroke="rgba(96, 165, 250, 0.28)"
            strokeWidth="1"
          />
          <path
            d={ROSETTE_INNER}
            fill="none"
            stroke="rgba(191, 219, 254, 0.32)"
            strokeWidth="1"
          />
          <circle
            cx="110"
            cy="110"
            r="34"
            fill="none"
            stroke="rgba(191, 219, 254, 0.4)"
            strokeWidth="1.2"
          />
          <text
            x="110"
            y="114"
            textAnchor="middle"
            fill="rgba(191, 219, 254, 0.72)"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
            letterSpacing="2"
          >
            TINDY
          </text>
        </svg>

        {/* Currency inner security border + corner calibration marks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-xl border border-sky-300/20 sm:inset-3.5 sm:rounded-2xl"
        >
          <span className="absolute -top-px -left-px size-3.5 rounded-tl-md border-t-2 border-l-2 border-sky-300/80" />
          <span className="absolute -top-px -right-px size-3.5 rounded-tr-md border-t-2 border-r-2 border-sky-300/80" />
          <span className="absolute -bottom-px -left-px size-3.5 rounded-bl-md border-b-2 border-l-2 border-sky-300/80" />
          <span className="absolute -right-px -bottom-px size-3.5 rounded-br-md border-r-2 border-b-2 border-sky-300/80" />
        </div>

        {/* Top microprint security band */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative mb-4 overflow-hidden border-b border-sky-300/15 pb-1.5 font-mono text-[9px] tracking-[0.22em] whitespace-nowrap text-sky-200/35 uppercase select-none"
        >
          {microprint}
        </div>

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 font-display text-sm font-semibold tracking-wider text-sky-200 uppercase">
                <Logo className="h-5 w-auto" color="fill-sky-400" />
                Tindy
              </span>

              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-sky-300/35 bg-sky-400/12 px-3 py-1 font-mono text-xs break-all text-sky-200 backdrop-blur-xs">
                <ShieldCheck className="size-3.5 shrink-0 text-sky-300" />
                № {certificate.code}
              </span>
            </div>

            <p className="mt-5 font-mono text-[11px] font-medium tracking-[0.16em] text-sky-200/75 uppercase">
              {t("cert.card.eyebrow")}
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight break-words text-white sm:text-[2rem]">
              {certificate.studentFullName}
            </h3>
            <p className="mt-2 font-display text-base leading-snug font-medium break-words text-sky-100/90 sm:text-xl">
              «{certificate.courseTitle}»
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-sky-300/15 pt-4 text-xs sm:grid-cols-2 sm:gap-6">
              <div className="min-w-0">
                <span className="block font-mono text-[10px] tracking-wider text-sky-200/55 uppercase">
                  {t("cert.card.teacher")}
                </span>
                <span className="mt-0.5 block truncate font-medium text-sky-50">
                  {certificate.teacherName}
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] tracking-wider text-sky-200/55 uppercase">
                  {t("cert.card.issuedDate")}
                </span>
                <span className="mt-0.5 block font-medium text-sky-50 tabular-nums">
                  {formatShortDate(certificate.issuedAt, currentLang)}
                </span>
              </div>
            </div>
          </div>

          <div className="relative flex shrink-0 flex-col items-center self-center rounded-2xl border border-sky-200/50 bg-white/95 p-3 text-center text-slate-900 shadow-[0_14px_34px_-10px_rgba(37,99,235,0.55)] sm:self-end">
            <QRCodeCanvas
              ref={qrCanvasRef}
              value={certificate.verificationUrl}
              size={112}
              level="M"
              bgColor="#ffffff"
              fgColor="#091536"
            />
            <span className="mt-1.5 max-w-[116px] truncate font-mono text-[9px] font-medium text-slate-500">
              {certificate.code}
            </span>
          </div>
        </div>

        {/* Bottom microprint security band */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative mt-5 overflow-hidden border-t border-sky-300/15 pt-1.5 font-mono text-[9px] tracking-[0.22em] whitespace-nowrap text-sky-200/35 uppercase select-none"
        >
          {microprint}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-8 sm:py-4">
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Button
            size="sm"
            className="col-span-2 sm:col-span-1"
            onClick={() =>
              downloadCertificatePdf(certificate, qrCanvasRef.current)
            }
          >
            <Download />
            {t("cert.card.downloadPdf")}
          </Button>
          <Button size="sm" variant="outline" onClick={handleShare}>
            <Share2 />
            {t("common.share")}
          </Button>
          <Button size="sm" variant="ghost" onClick={handleCopy}>
            <Copy />
            {t("cert.card.copyLink")}
          </Button>
        </div>

        {showVerifyLink && (
          <Button size="sm" variant="link" asChild>
            <Link
              to="/certificates/verify/$code"
              params={{ code: certificate.code }}
            >
              {t("cert.card.verifyPage")}
              <ExternalLink />
            </Link>
          </Button>
        )}
      </div>
    </article>
  )
}
