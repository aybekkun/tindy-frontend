import { createFileRoute } from "@tanstack/react-router"

import { Seo } from "@/components/shared/seo"
import { resolveSiteUrl } from "@/config/env"
import { BookletPrinterWorkbench } from "@/features/tools/booklet-printer/components/booklet-printer-workbench"
import { getBookletPrinterCopy } from "@/features/tools/booklet-printer/i18n"
import { getToolsCatalogCopy } from "@/features/tools/i18n/catalog"
import { useTranslation } from "@/hooks/use-translation"

export const Route = createFileRoute("/_public/tools/booklet-printer")({
  component: BookletPrinterPage,
})

function BookletPrinterPage() {
  const { currentLang } = useTranslation()
  const catalogCopy = getToolsCatalogCopy(currentLang)
  const copy = getBookletPrinterCopy(currentLang)

  return (
    <>
      <Seo
        title={copy.seo.title}
        description={copy.seo.description}
        keywords={copy.seo.keywords}
        canonicalPath="/tools/booklet-printer"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: copy.seo.appName,
            url: resolveSiteUrl("/tools/booklet-printer"),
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
                name: catalogCopy.booklet.title,
                item: resolveSiteUrl("/tools/booklet-printer"),
              },
            ],
          },
        ]}
      />
      <BookletPrinterWorkbench />
    </>
  )
}
