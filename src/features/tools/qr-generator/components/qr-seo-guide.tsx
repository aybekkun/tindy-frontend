import { ToolSeoGuide } from "@/features/tools/components/tool-seo-guide"
import type { QrGeneratorCopy } from "@/features/tools/qr-generator/i18n"

interface QrSeoGuideProps {
  copy: QrGeneratorCopy["guide"]
}

export function QrSeoGuide({ copy }: QrSeoGuideProps) {
  return (
    <ToolSeoGuide
      headingId="qr-guide-heading"
      title={copy.title}
      description={copy.description}
      faqs={copy.faqs}
    />
  )
}
