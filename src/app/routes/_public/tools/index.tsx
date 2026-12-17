import { createFileRoute } from "@tanstack/react-router"

import { Seo } from "@/components/shared/seo"
import { resolveSiteUrl } from "@/config/env"
import { ToolsCatalog } from "@/features/tools/components/tools-catalog"
import { getToolsCatalogCopy } from "@/features/tools/i18n/catalog"
import { useTranslation } from "@/hooks/use-translation"

export const Route = createFileRoute("/_public/tools/")({
  component: ToolsPage,
})

function ToolsPage() {
  const { currentLang } = useTranslation()
  const copy = getToolsCatalogCopy(currentLang)

  return (
    <>
      <Seo
        title={copy.seo.title}
        description={copy.seo.description}
        keywords={copy.seo.keywords}
        canonicalPath="/tools"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: copy.seo.collectionName,
            description: copy.seo.collectionDesc,
            url: resolveSiteUrl("/tools"),
            inLanguage: currentLang,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: copy.seo.breadcrumbHome,
                item: resolveSiteUrl("/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: copy.seo.breadcrumbTools,
                item: resolveSiteUrl("/tools"),
              },
            ],
          },
        ]}
      />
      <ToolsCatalog />
    </>
  )
}
