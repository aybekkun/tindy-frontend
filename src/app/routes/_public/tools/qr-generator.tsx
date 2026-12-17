import { createFileRoute } from "@tanstack/react-router"

import { Seo } from "@/components/shared/seo"
import { resolveSiteUrl } from "@/config/env"
import { getToolsCatalogCopy } from "@/features/tools/i18n/catalog"
import { QrGeneratorWorkbench } from "@/features/tools/qr-generator/components/qr-generator-workbench"
import { getQrGeneratorCopy } from "@/features/tools/qr-generator/i18n"
import { useTranslation } from "@/hooks/use-translation"

export const Route = createFileRoute("/_public/tools/qr-generator")({
  component: QrGeneratorPage,
})

function QrGeneratorPage() {
  const { currentLang } = useTranslation()
  const catalogCopy = getToolsCatalogCopy(currentLang)
  const copy = getQrGeneratorCopy(currentLang)

  return (
    <>
      <Seo
        title={copy.seo.title}
        description={copy.seo.description}
        keywords={copy.seo.keywords}
        canonicalPath="/tools/qr-generator"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: copy.seo.appName,
            url: resolveSiteUrl("/tools/qr-generator"),
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any",
            inLanguage: currentLang,
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            featureList: copy.seo.featureList,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: catalogCopy.seo.breadcrumbHome,
                item: resolveSiteUrl("/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: catalogCopy.seo.breadcrumbTools,
                item: resolveSiteUrl("/tools"),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: catalogCopy.qr.title,
                item: resolveSiteUrl("/tools/qr-generator"),
              },
            ],
          },
        ]}
      />
      <QrGeneratorWorkbench />
    </>
  )
}
