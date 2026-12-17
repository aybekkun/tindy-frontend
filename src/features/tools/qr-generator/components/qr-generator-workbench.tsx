import * as React from "react"
import { Link } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"

import { getToolsCatalogCopy } from "@/features/tools/i18n/catalog"
import { ToolTindyCta } from "@/features/tools/components/tool-tindy-cta"
import { QrPayloadForms } from "@/features/tools/qr-generator/components/qr-payload-forms"
import { QrPreviewStage } from "@/features/tools/qr-generator/components/qr-preview-stage"
import { QrSeoGuide } from "@/features/tools/qr-generator/components/qr-seo-guide"
import { QrStyleControls } from "@/features/tools/qr-generator/components/qr-style-controls"
import { getQrGeneratorCopy } from "@/features/tools/qr-generator/i18n"
import type {
  QrPayloadState,
  QrStyleConfig,
} from "@/features/tools/qr-generator/types/qr"
import { buildQrPayload } from "@/features/tools/qr-generator/utils/qr-payload"
import { QR_COLOR_PRESETS } from "@/features/tools/qr-generator/utils/qr-presets"
import { createQrMatrix } from "@/features/tools/qr-generator/utils/qr-renderer"
import { useTranslation } from "@/hooks/use-translation"

const INITIAL_PAYLOAD: QrPayloadState = {
  tab: "url",
  url: "https://tindy.uz",
  text: "",
  wifi: {
    ssid: "",
    password: "",
    encryption: "WPA",
    hidden: false,
  },
  contact: {
    channel: "telegram",
    value: "@tindy_uz",
  },
  vcard: {
    fullName: "",
    organization: "",
    title: "",
    phone: "",
    email: "",
    website: "",
  },
}

const INITIAL_STYLE: QrStyleConfig = {
  fgColor: QR_COLOR_PRESETS[0].fgColor,
  bgColor: QR_COLOR_PRESETS[0].bgColor,
  dotStyle: "square",
  ecLevel: "M",
  margin: 2,
  exportSize: 1024,
  logoDataUrl: null,
  logoName: null,
  logoSizeRatio: 0.2,
}

export function QrGeneratorWorkbench() {
  const { currentLang } = useTranslation()
  const catalogCopy = getToolsCatalogCopy(currentLang)
  const copy = getQrGeneratorCopy(currentLang)

  const [payloadState, setPayloadState] =
    React.useState<QrPayloadState>(INITIAL_PAYLOAD)
  const [styleConfig, setStyleConfig] =
    React.useState<QrStyleConfig>(INITIAL_STYLE)

  const built = React.useMemo(
    () => buildQrPayload(payloadState, copy.payloadHints),
    [copy.payloadHints, payloadState]
  )

  const { matrix, error } = React.useMemo(
    () =>
      built.isValid
        ? createQrMatrix(
            built.value,
            styleConfig.ecLevel,
            copy.renderer.limitExceeded
          )
        : { matrix: null, error: null },
    [
      built.isValid,
      built.value,
      copy.renderer.limitExceeded,
      styleConfig.ecLevel,
    ]
  )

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
            id="qr-tool-heading"
            className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-display-lg"
          >
            {copy.header.title}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {copy.header.subtitle}
          </p>
        </div>
      </header>

      <section aria-labelledby="qr-tool-heading">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-8 rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-7">
            <QrPayloadForms
              state={payloadState}
              onChange={setPayloadState}
              hint={built.hint}
              copy={copy}
            />
            <QrStyleControls
              style={styleConfig}
              onChange={setStyleConfig}
              copy={copy}
            />
          </div>

          <div className="lg:col-span-5">
            <QrPreviewStage
              matrix={matrix}
              matrixError={error}
              style={styleConfig}
              isValid={built.isValid}
              copy={copy}
            />
          </div>
        </div>
      </section>

      <QrSeoGuide copy={copy.guide} />

      <ToolTindyCta variant="qr" />
    </main>
  )
}
