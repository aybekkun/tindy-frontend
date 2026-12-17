import { ToolSeoGuide } from "@/features/tools/components/tool-seo-guide"
import type { BookletPrinterCopy } from "@/features/tools/booklet-printer/i18n"

interface BookletSeoGuideProps {
  copy: BookletPrinterCopy["guide"]
}

export function BookletSeoGuide({ copy }: BookletSeoGuideProps) {
  return (
    <ToolSeoGuide
      headingId="booklet-guide-heading"
      title={copy.title}
      description={copy.description}
      specs={copy.specs}
      faqs={copy.faqs}
    />
  )
}
